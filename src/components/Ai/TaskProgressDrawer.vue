<!-- 异步长任务进度条 + 实时滚动日志 + 取消/重试按钮。 -->
<template>
  <el-drawer
    v-model="visible"
    :size="drawerSize"
    :close-on-click-modal="!cancelling && !retrying"
    class="ai-task-drawer"
  >
    <template #header>
      <div class="ai-task__header">
        <div class="ai-task__title-row">
          <h3 class="ai-task__title">{{ title || $t('ai:task.title') }}</h3>
          <span class="ai-task__status" :class="`is-${taskStatus}`">
            <span class="ai-task__status-dot" aria-hidden="true" />
            {{ statusLabel }}
          </span>
        </div>
        <p v-if="task" class="ai-task__meta">
          <span class="ai-task__task-id">{{ $t('ai:task.taskIdLabel', { id: task.taskId }) }}</span>
          <span v-if="task.taskName" class="ai-task__task-name">{{ task.taskName }}</span>
        </p>
      </div>
    </template>

    <div class="ai-task">
      <div v-if="loading" class="ai-task__loading">{{ $t('ai:common.loading') }}...</div>

      <template v-else>
        <section class="ai-task__progress-card">
          <div class="ai-task__progress-head">
            <span class="ai-task__section-label">{{ $t('ai:task.progress') }}</span>
            <span class="ai-task__progress-value">{{ progressValue }}%</span>
          </div>
          <div
            class="ai-task__progress-track"
            role="progressbar"
            :aria-valuenow="progressValue"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span
              class="ai-task__progress-bar"
              :class="`is-${taskStatus}`"
              :style="{ width: `${progressValue}%` }"
            />
          </div>
          <p v-if="task?.errorMessage" class="ai-task__error" role="alert">
            {{ task.errorMessage }}
          </p>
        </section>

        <section class="ai-task__log-section">
          <header class="ai-task__log-head">
            <span class="ai-task__section-label">{{ $t('ai:task.logs') }}</span>
            <span class="ai-task__log-count">{{ logLines.length }}</span>
          </header>
          <div ref="logPanelRef" class="ai-task__log-panel" role="log" aria-live="polite">
            <div v-if="logLines.length === 0" class="ai-task__log-empty">
              {{ $t('ai:task.noLogs') }}
            </div>
            <div
              v-for="(line, index) in logLines"
              :key="line.logId ?? `${line.logTime ?? ''}-${index}`"
              class="ai-task__log-line"
              :class="`is-${line.level}`"
            >
              <span class="ai-task__log-time">{{ formatLogTime(line.logTime) }}</span>
              <span class="ai-task__log-level">{{ logLevelLabel(line.level) }}</span>
              <span class="ai-task__log-text">{{ line.message }}</span>
            </div>
          </div>
        </section>
      </template>
    </div>

    <template #footer>
      <div class="ai-task__footer">
        <button type="button" class="ai-task__btn is-ghost" @click="visible = false">
          {{ $t('ai:task.close') }}
        </button>
        <button
          v-if="retryAvailable"
          type="button"
          class="ai-task__btn is-primary"
          :disabled="retrying || cancelling || !taskId"
          @click="handleRetry"
        >
          <span v-if="retrying" class="ai-task__btn-spinner" aria-hidden="true" />
          {{ $t('ai:task.retry') }}
        </button>
        <button
          v-if="cancelAvailable"
          type="button"
          class="ai-task__btn is-danger"
          :disabled="cancelling || retrying || !taskId"
          @click="handleCancel"
        >
          <span v-if="cancelling" class="ai-task__btn-spinner" aria-hidden="true" />
          {{ $t('ai:task.cancel') }}
        </button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { t } from '@/i18n'
import type { AiTaskLogLine, AiTaskProgress, AiTaskStatus } from '@/types/api/ai/common.types'
import type { EntityId } from '@/types/api/contracts'

interface Props {
  modelValue: boolean
  task?: AiTaskProgress | null
  logs?: AiTaskLogLine[]
  title?: string
  loading?: boolean
  cancelling?: boolean
  retrying?: boolean
  canCancel?: boolean
  canRetry?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  task: null,
  logs: () => [],
  title: '',
  loading: false,
  cancelling: false,
  retrying: false,
  canCancel: undefined,
  canRetry: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  cancel: [taskId: EntityId]
  retry: [taskId: EntityId]
}>()

const drawerSize = 'min(640px, 94vw)'
const logPanelRef = ref<HTMLElement | null>(null)

const STATUSES: AiTaskStatus[] = [
  'pending',
  'queued',
  'running',
  'success',
  'failed',
  'timeout',
  'cancelling',
  'cancelled',
]

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    if ((props.cancelling || props.retrying) && !value) return
    emit('update:modelValue', value)
  },
})

const taskStatus = computed<AiTaskStatus>(() => {
  const value = props.task?.status as AiTaskStatus | undefined
  return value && STATUSES.includes(value) ? value : 'pending'
})

const statusLabel = computed(() => t(`ai:task.statusMap.${taskStatus.value}`))

const progressValue = computed(() => {
  const raw = Number(props.task?.progress ?? 0)
  if (!Number.isFinite(raw)) return 0
  return Math.max(0, Math.min(100, Math.round(raw)))
})

const logLines = computed<AiTaskLogLine[]>(() => props.logs || [])

const taskId = computed<EntityId | null>(() => props.task?.taskId ?? null)

const cancelAvailable = computed(() => {
  if (props.canCancel !== undefined) return props.canCancel
  return ['pending', 'queued', 'running'].includes(taskStatus.value)
})

const retryAvailable = computed(() => {
  if (props.canRetry !== undefined) return props.canRetry
  return ['failed', 'timeout', 'cancelled'].includes(taskStatus.value)
})

function logLevelLabel(level: string): string {
  if (level === 'error') return t('ai:task.logLevel.error')
  if (level === 'warn') return t('ai:task.logLevel.warn')
  return t('ai:task.logLevel.info')
}

function formatLogTime(value?: string): string {
  if (!value) return '--:--:--'
  const match = value.match(/T(\d{2}:\d{2}:\d{2})/)
  return match ? match[1] : value.slice(0, 19).replace('T', ' ')
}

function scrollLogsToBottom() {
  const panel = logPanelRef.value
  if (panel) panel.scrollTop = panel.scrollHeight
}

watch(
  () => logLines.value.length,
  () => {
    void nextTick(scrollLogsToBottom)
  },
)

watch(
  () => props.modelValue,
  (open) => {
    if (open) void nextTick(scrollLogsToBottom)
  },
)

function handleCancel() {
  if (!taskId.value || props.cancelling) return
  emit('cancel', taskId.value)
  ElMessage.success(t('ai:task.cancelSent'))
}

function handleRetry() {
  if (!taskId.value || props.retrying) return
  emit('retry', taskId.value)
  ElMessage.success(t('ai:task.retrySent'))
}
</script>

<style scoped>
.ai-task {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 100%;
}

.ai-task__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ai-task__title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai-task__title {
  margin: 0;
  color: #0f172a;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.ai-task__status {
  --status-color: #64748b;
  --status-bg: rgba(100, 116, 139, 0.1);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border: 1px solid color-mix(in srgb, var(--status-color) 28%, transparent);
  border-radius: 999px;
  background: var(--status-bg);
  color: var(--status-color);
  font-size: 12px;
  font-weight: 600;
}

.ai-task__status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 16%, transparent);
}

.ai-task__status.is-running,
.ai-task__status.is-queued,
.ai-task__status.is-pending {
  --status-color: #1d4ed8;
  --status-bg: rgba(29, 78, 216, 0.1);
}

.ai-task__status.is-running .ai-task__status-dot {
  animation: ai-task-pulse 1.4s ease-in-out infinite;
}

.ai-task__status.is-success {
  --status-color: #0f766e;
  --status-bg: rgba(15, 118, 110, 0.1);
}

.ai-task__status.is-failed,
.ai-task__status.is-timeout {
  --status-color: #b91c1c;
  --status-bg: rgba(185, 28, 28, 0.1);
}

.ai-task__status.is-cancelled,
.ai-task__status.is-cancelling {
  --status-color: #b45309;
  --status-bg: rgba(180, 83, 9, 0.1);
}

.ai-task__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.ai-task__task-id {
  padding: 1px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.05);
  color: #475569;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}

.ai-task__task-name {
  color: #64748b;
  font-size: 12px;
}

.ai-task__progress-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 16px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.86), rgba(255, 255, 255, 0.58));
  box-shadow:
    0 10px 28px rgba(15, 23, 42, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(18px) saturate(140%);
}

.ai-task__progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ai-task__section-label {
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.ai-task__progress-value {
  color: #1d4ed8;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  font-weight: 700;
}

.ai-task__progress-track {
  position: relative;
  height: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.07);
}

.ai-task__progress-bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
  transition: width 0.35s ease;
  box-shadow: 0 0 12px rgba(37, 99, 235, 0.35);
}

.ai-task__progress-bar.is-success {
  background: linear-gradient(90deg, #14b8a6, #0f766e);
  box-shadow: 0 0 12px rgba(15, 118, 110, 0.3);
}

.ai-task__progress-bar.is-failed,
.ai-task__progress-bar.is-timeout {
  background: linear-gradient(90deg, #f87171, #b91c1c);
  box-shadow: 0 0 12px rgba(185, 28, 28, 0.3);
}

.ai-task__progress-bar.is-cancelled,
.ai-task__progress-bar.is-cancelling {
  background: linear-gradient(90deg, #f59e0b, #b45309);
}

.ai-task__error {
  margin: 2px 0 0;
  padding: 7px 10px;
  border-radius: 8px;
  background: rgba(220, 38, 38, 0.08);
  color: #b91c1c;
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.ai-task__log-section {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 280px;
}

.ai-task__log-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ai-task__log-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.05);
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
}

.ai-task__log-panel {
  flex: 1;
  max-height: 360px;
  min-height: 220px;
  padding: 12px 14px;
  overflow-y: auto;
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 14px;
  background: linear-gradient(160deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.35) transparent;
}

.ai-task__log-empty {
  padding: 24px 0;
  color: rgba(148, 163, 184, 0.65);
  font-size: 12px;
  text-align: center;
}

.ai-task__log-line {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 3px 0;
  color: #cbd5e1;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
}

.ai-task__log-time {
  flex: none;
  color: rgba(148, 163, 184, 0.72);
}

.ai-task__log-level {
  flex: none;
  width: 34px;
  color: #60a5fa;
  font-weight: 600;
}

.ai-task__log-line.is-warn .ai-task__log-level {
  color: #fbbf24;
}

.ai-task__log-line.is-error .ai-task__log-level {
  color: #f87171;
}

.ai-task__log-line.is-error .ai-task__log-text {
  color: #fecaca;
}

.ai-task__log-text {
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.ai-task__loading {
  padding: 42px 0;
  color: #64748b;
  font-size: 13px;
  text-align: center;
}

.ai-task__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ai-task__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 96px;
  padding: 9px 18px;
  border: 1px solid transparent;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-task__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.ai-task__btn.is-ghost {
  border-color: rgba(148, 163, 184, 0.32);
  background: rgba(255, 255, 255, 0.8);
  color: #475569;
}

.ai-task__btn.is-primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.22);
}

.ai-task__btn.is-danger {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: #fff;
  box-shadow: 0 8px 20px rgba(220, 38, 38, 0.22);
}

.ai-task__btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.ai-task__btn-spinner {
  width: 13px;
  height: 13px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ai-task-spin 0.8s linear infinite;
}

@keyframes ai-task-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes ai-task-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}
</style>
