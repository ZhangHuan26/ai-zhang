/**
 * 应用编排类型契约：prompt, agent, tool, mcp, workflow, designer, run, approval, chat, feedback。
 * 与后端 module_ai VO 一一对应。
 */

import type {
  AiPageQuery,
  AiPublishStatus,
  AiResourceBase,
  AiReviewStatus,
} from './common.types'
import type { EntityId, IsoTimestamp } from '../contracts'

export interface AiPrompt extends Omit<AiResourceBase, 'status'> {
  status?: AiPublishStatus
  content?: string
  variables?: Array<Record<string, unknown>>
}

export interface AiPromptForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  content: string
  variables?: Array<Record<string, unknown>>
}

export interface AiAgent extends Omit<AiResourceBase, 'status'> {
  status?: AiPublishStatus
  modelBindingMode?: 'alias' | 'pinned_revision'
  modelAliasId?: number | null
}

export interface AiAgentForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  modelBindingMode?: 'alias' | 'pinned_revision'
  modelAliasId?: number | null
}

export interface AiTool extends Omit<AiResourceBase, 'status'> {
  toolType?: 'builtin' | 'http' | 'business_api' | 'db_query' | 'python' | 'mcp'
  riskLevel?: 'low' | 'medium' | 'high'
  status?: AiPublishStatus
}

export interface AiToolForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  toolType: 'builtin' | 'http' | 'business_api' | 'db_query' | 'python' | 'mcp'
  riskLevel?: 'low' | 'medium' | 'high'
}

export interface AiMcpServer extends Omit<AiResourceBase, 'status'> {
  endpoint?: string | null
  transport?: string | null
  status?: AiPublishStatus
}

export interface AiMcpServerForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  endpoint?: string | null
  transport?: string | null
}

export interface AiWorkflow extends Omit<AiResourceBase, 'status'> {
  status?: AiPublishStatus
  definition?: Record<string, unknown>
}

export interface AiWorkflowForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  definition?: Record<string, unknown>
}

export interface AiWorkflowNode {
  key: string
  type:
    | 'start'
    | 'end'
    | 'model'
    | 'prompt'
    | 'retrieval'
    | 'agent'
    | 'tool'
    | 'http'
    | 'condition'
    | 'transform'
    | 'approval'
    | 'loop'
    | 'delay'
  label?: string
  config?: Record<string, unknown>
  position?: { x: number; y: number }
}

export interface AiWorkflowEdge {
  source: string
  target: string
  condition?: string
}

export interface AiWorkflowDefinition {
  nodes: AiWorkflowNode[]
  edges: AiWorkflowEdge[]
}

export interface AiApproval {
  approvalId: number
  approvalType: string
  stepId?: number | null
  objectType?: string | null
  objectId?: string | null
  projectId?: number | null
  initiatorUserId?: number | null
  approverUserId?: number | null
  approverRoleId?: number | null
  title: string
  conditionConfig?: Record<string, unknown>
  requestData?: Record<string, unknown> | null
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'cancelled'
  expireTime?: IsoTimestamp | null
  decidedBy?: number | null
  decisionComment?: string | null
  decidedTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiApprovalDecision {
  approvalId: number
  decision: 'approved' | 'rejected'
  comment?: string | null
}

export interface AiAppRun {
  runId: number
  agentVersionId?: number | null
  workflowVersionId?: number | null
  parentRunId?: number | null
  taskId?: number | null
  userId?: number | null
  projectId?: number | null
  isTest?: boolean
  status: string
  inputData?: Record<string, unknown> | null
  outputData?: Record<string, unknown> | null
  errorMessage?: string | null
  traceId?: string
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
}

export interface AiAppRunStep {
  stepId: number
  runId: number
  seqNo: number
  nodeKey?: string | null
  nodeType: string
  toolVersionId?: number | null
  status: string
  inputData?: Record<string, unknown> | null
  outputData?: Record<string, unknown> | null
  errorMessage?: string | null
  hasSideEffect?: boolean
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
}

export interface AiAppRunQuery extends AiPageQuery {
  status?: string
  runType?: string
}

export interface AiChatMessagePayload {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  name?: string
}

export interface AiChatCompletionRequest {
  model: string
  messages: AiChatMessagePayload[]
  stream?: boolean
  conversationId?: number | null
  temperature?: number
  maxTokens?: number
}

export interface AiChatStreamChunk {
  id?: string
  model?: string
  choices?: Array<{
    index?: number
    delta?: { role?: string; content?: string }
    finishReason?: string | null
  }>
  usage?: {
    promptTokens?: number
    completionTokens?: number
    totalTokens?: number
  }
}

export interface AiConversation {
  conversationId: number
  userId?: number | null
  projectId: number
  aliasId?: number | null
  agentVersionId?: number | null
  title?: string | null
  status: 'active' | 'archived' | 'deleted'
  storeContent?: boolean
  retentionUntil?: IsoTimestamp | null
  lastMessageTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiMessage {
  messageId: number
  conversationId: number
  seqNo?: number
  role: 'system' | 'user' | 'assistant' | 'tool'
  content?: string | null
  modelVersionId?: number | null
  inputTokens?: number | null
  outputTokens?: number | null
  noAnswer?: boolean
  traceId?: string | null
  createTime?: IsoTimestamp | null
}

export interface AiMessageCitation {
  citationId: number
  messageId: number
  chunkId?: number | null
  documentId?: number | null
  documentTitle: string
  pageNo?: number | null
  quote?: string | null
  score?: number | null
}

export interface AiFeedback {
  feedbackId: number
  messageId?: number | null
  runId?: number | null
  traceId?: string | null
  userId: number
  rating: 'up' | 'down' | 'neutral'
  score?: number | null
  category?: string | null
  commentText?: string | null
  correction?: string | null
  reviewStatus: AiReviewStatus
  createTime?: IsoTimestamp | null
}

export interface AiFeedbackForm {
  messageId: EntityId
  rating: 'up' | 'down' | 'neutral'
  category?: string | null
  comment?: string | null
}
