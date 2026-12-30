/**
 * 基于 fetch + ReadableStream 的 SSE 流式客户端（支持 AbortController 停止生成）。
 *
 * 适用于 POST 请求体 + text/event-stream 响应（对话流式生成、任务日志、训练日志等）。
 */

import { i18n } from '@/i18n'
import { getToken } from '@/utils/auth'

export interface AiSseMessage<T = unknown> {
  id?: string
  event?: string
  data: string
  json?: T
}

export interface AiSseStreamOptions<T = unknown> {
  url: string
  method?: 'GET' | 'POST'
  body?: unknown
  headers?: Record<string, string>
  token?: string | null
  signal?: AbortSignal
  parseJson?: boolean
  onOpen?: (response: Response) => void
  onMessage?: (message: AiSseMessage<T>) => void
  onError?: (error: Error) => void
  onDone?: () => void
  onClose?: () => void
}

export class AiSseError extends Error {
  status: number
  body: string

  constructor(message: string, status: number, body: string) {
    super(message)
    this.name = 'AiSseError'
    this.status = status
    this.body = body
  }
}

interface RawSseEvent {
  id?: string
  event?: string
  data: string
}

/**
 * 增量 SSE 解析器：按行解析事件字段，空行触发事件派发。
 */
export class SseParser {
  private buffer = ''
  private eventName: string | undefined
  private eventId: string | undefined
  private dataLines: string[] = []

  feed(chunk: string): RawSseEvent[] {
    this.buffer += chunk
    const events: RawSseEvent[] = []
    let index = this.buffer.indexOf('\n')
    while (index >= 0) {
      const rawLine = this.buffer.slice(0, index)
      this.buffer = this.buffer.slice(index + 1)
      const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine
      const event = this.consumeLine(line)
      if (event) events.push(event)
      index = this.buffer.indexOf('\n')
    }
    return events
  }

  flush(): RawSseEvent[] {
    const events: RawSseEvent[] = []
    if (this.buffer.length > 0) {
      const line = this.buffer.endsWith('\r') ? this.buffer.slice(0, -1) : this.buffer
      this.buffer = ''
      const event = this.consumeLine(line)
      if (event) events.push(event)
    }
    const finalEvent = this.buildEvent()
    if (finalEvent) events.push(finalEvent)
    return events
  }

  private consumeLine(line: string): RawSseEvent | null {
    if (line === '') return this.buildEvent()
    if (line.startsWith(':')) return null
    const separator = line.indexOf(':')
    const field = separator >= 0 ? line.slice(0, separator) : line
    let value = separator >= 0 ? line.slice(separator + 1) : ''
    if (value.startsWith(' ')) value = value.slice(1)
    if (field === 'data') {
      this.dataLines.push(value)
    } else if (field === 'event') {
      this.eventName = value
    } else if (field === 'id') {
      this.eventId = value
    }
    return null
  }

  private buildEvent(): RawSseEvent | null {
    if (this.dataLines.length === 0 && this.eventName === undefined && this.eventId === undefined) {
      return null
    }
    const event: RawSseEvent = {
      data: this.dataLines.join('\n'),
      ...(this.eventName !== undefined ? { event: this.eventName } : {}),
      ...(this.eventId !== undefined ? { id: this.eventId } : {}),
    }
    this.dataLines = []
    this.eventName = undefined
    this.eventId = undefined
    return event
  }
}

function resolveUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url
  const base = import.meta.env.VITE_APP_BASE_API || ''
  if (!base) return url
  return `${base.replace(/\/$/, '')}/${url.replace(/^\//, '')}`
}

function buildHeaders(options: AiSseStreamOptions<unknown>): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'text/event-stream',
    'Cache-Control': 'no-cache',
    ...(i18n.headers as Record<string, string>),
    ...options.headers,
  }
  if (options.body !== undefined && !Object.keys(headers).some((key) => key.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = 'application/json;charset=utf-8'
  }
  const token = options.token === undefined ? getToken() : options.token
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

async function readErrorBody(response: Response): Promise<string> {
  try {
    return await response.text()
  } catch {
    return response.statusText
  }
}

function toMessage<T>(event: RawSseEvent, parseJson: boolean): AiSseMessage<T> {
  const message: AiSseMessage<T> = {
    ...(event.id !== undefined ? { id: event.id } : {}),
    ...(event.event !== undefined ? { event: event.event } : {}),
    data: event.data,
  }
  if (parseJson && event.data && event.data !== '[DONE]') {
    try {
      message.json = JSON.parse(event.data) as T
    } catch {
      // 保留原始文本，由上层按事件类型决定是否忽略
    }
  }
  return message
}

export async function streamSse<T = unknown>(options: AiSseStreamOptions<T>): Promise<void> {
  const controller = new AbortController()
  const externalSignal = options.signal
  const abortFromExternal = () => controller.abort(externalSignal?.reason)
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason)
    } else {
      externalSignal.addEventListener('abort', abortFromExternal, { once: true })
    }
  }
  const parseJson = options.parseJson !== false
  const parser = new SseParser()
  let completed = false
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined

  try {
    const response = await fetch(resolveUrl(options.url), {
      method: options.method || 'POST',
      headers: buildHeaders(options as AiSseStreamOptions<unknown>),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
      credentials: 'same-origin',
      cache: 'no-store',
    })
    if (!response.ok) {
      const body = await readErrorBody(response)
      throw new AiSseError(`SSE 请求失败 (${response.status})`, response.status, body)
    }
    options.onOpen?.(response)
    if (!response.body) {
      throw new AiSseError('当前浏览器不支持流式响应读取', response.status, '')
    }
    reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    const dispatch = (events: RawSseEvent[]) => {
      for (const event of events) {
        if (event.data === '[DONE]' || event.event === 'done') {
          completed = true
          options.onMessage?.(toMessage<T>(event, parseJson))
          options.onDone?.()
          return true
        }
        options.onMessage?.(toMessage<T>(event, parseJson))
      }
      return false
    }
    while (!completed) {
      const { value, done } = await reader.read()
      if (done) {
        dispatch(parser.flush())
        break
      }
      const chunk = decoder.decode(value, { stream: true })
      if (dispatch(parser.feed(chunk))) break
    }
    if (!completed) options.onDone?.()
  } catch (error) {
    if (controller.signal.aborted) {
      return
    }
    const normalized = error instanceof Error ? error : new Error(String(error))
    options.onError?.(normalized)
    throw normalized
  } finally {
    if (externalSignal) externalSignal.removeEventListener('abort', abortFromExternal)
    if (reader) {
      try {
        await reader.cancel()
      } catch {
        // 流已关闭时忽略取消异常
      }
    }
    options.onClose?.()
  }
}

export class AiSseClient {
  private controller: AbortController | null = null

  get signal(): AbortSignal | null {
    return this.controller?.signal ?? null
  }

  get streaming(): boolean {
    return this.controller !== null && !this.controller.signal.aborted
  }

  async stream<T = unknown>(options: AiSseStreamOptions<T>): Promise<void> {
    this.abort()
    this.controller = new AbortController()
    const abortFromLocal = () => this.controller?.abort()
    options.signal?.addEventListener('abort', abortFromLocal, { once: true })
    try {
      await streamSse<T>({ ...options, signal: this.controller.signal })
    } finally {
      options.signal?.removeEventListener('abort', abortFromLocal)
      this.controller = null
    }
  }

  abort(reason?: string): void {
    if (this.controller && !this.controller.signal.aborted) {
      this.controller.abort(reason ?? 'user-abort')
    }
    this.controller = null
  }
}
