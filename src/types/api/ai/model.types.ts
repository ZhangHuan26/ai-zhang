/**
 * 模型中心类型契约：provider, model, modelversion, deployment, alias, route, node, task。
 * 与后端 module_ai VO 一一对应。
 */

import type {
  AiDeploymentState,
  AiEnableStatus,
  AiHealthStatus,
  AiPageQuery,
  AiResourceBase,
  AiTaskStatus,
  AiTaskType,
} from './common.types'
import type { EntityId, IsoTimestamp } from '../contracts'

export interface AiProvider {
  providerId: number
  providerCode: string
  providerName: string
  providerKind: 'repository' | 'cloud' | 'runtime' | 'upload'
  baseUrl?: string | null
  secretId?: number | null
  isExternal?: boolean
  healthStatus?: AiHealthStatus
  lastCheckTime?: IsoTimestamp | null
  config?: Record<string, unknown>
  status?: AiEnableStatus
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface AiProviderForm {
  providerCode: string
  providerName: string
  providerKind: AiProvider['providerKind']
  baseUrl?: string | null
  secretId?: number | null
  isExternal?: boolean
  config?: Record<string, unknown>
}

export interface AiProviderQuery extends AiPageQuery {
  keyword?: string
  providerKind?: AiProvider['providerKind']
  status?: AiEnableStatus
}

export interface AiModel extends AiResourceBase {
  modelType?: 'llm' | 'embedding' | 'reranker' | 'multimodal' | 'vision' | 'asr' | 'tts' | 'other'
  providerId?: number | null
  allowCloudCall?: boolean
  status?: AiEnableStatus
}

export interface AiModelForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  modelType: NonNullable<AiModel['modelType']>
  providerId?: number | null
  allowCloudCall?: boolean
}

export interface AiModelVersion {
  versionId: number
  modelId: number
  versionNo: string
  versionNote?: string | null
  sourceRevision?: string | null
  baseVersionId?: number | null
  inputModalities?: string[]
  outputModalities?: string[]
  supportsTools?: boolean
  supportsStructured?: boolean
  contextLength?: number | null
  maxOutputTokens?: number | null
  embeddingDimension?: number | null
  trainMethods?: string[]
  minGpuMemoryMb?: number | null
  licenseName?: string | null
  status: 'draft' | 'evaluating' | 'confirmed' | 'published' | 'offline' | 'rejected'
  architecture?: string | null
  modelFormat?: string | null
  quantization?: string | null
  parameterCount?: number | null
  publishedTime?: IsoTimestamp | null
  offlineTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiModelVersionForm {
  modelId?: number
  versionNo?: string
  versionNote?: string | null
  sourceRevision?: string | null
  baseVersionId?: number | null
}

export interface AiModelArtifact {
  artifactId: number
  versionId: number
  artifactType: string
  fileId?: string | null
  uri?: string | null
  sha256?: string | null
  sizeBytes?: number | null
  createTime?: IsoTimestamp | null
}

export interface AiModelCheck {
  checkId: number
  versionId: number
  checkType: string
  result: 'pending' | 'passed' | 'failed' | 'review'
  detail?: Record<string, unknown> | null
  createTime?: IsoTimestamp | null
}

export interface AiDeployment {
  deploymentId: number
  deploymentName: string
  versionId?: number
  runtimeType: 'ollama' | 'vllm' | 'local' | 'remote_gpu' | 'cloud_api' | 'compatible'
  providerId?: number | null
  nodeId?: number | null
  endpoint?: string | null
  upstreamModelName?: string | null
  desiredState: AiDeploymentState
  actualState: AiDeploymentState
  healthStatus: AiHealthStatus
  isExternal?: boolean | null
  callable?: boolean
  maxConcurrency?: number | null
  runConfig?: Record<string, unknown>
  currentLoad?: number
  lastHealthTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiDeploymentForm {
  deploymentName: string
  runtimeType: AiDeployment['runtimeType']
  versionId?: number | null
  providerId?: number | null
  isExternal?: boolean | null
  runConfig?: Record<string, unknown>
}

export interface AiModelAlias extends AiResourceBase {
  dataPolicy?: string
  currentRevisionId?: number | null
}

export interface AiAliasRevision {
  revisionId: number
  aliasId: number
  versionId?: number | null
  deploymentId?: number | null
  groupId?: number | null
  revisionNo?: number
  status?: string
  createTime?: IsoTimestamp | null
}

export interface AiRouteGroup {
  groupId: number
  groupName: string
  strategy: 'fixed' | 'scene' | 'capability' | 'health' | 'load' | 'weight' | 'failover'
  description?: string | null
  status?: AiEnableStatus
}

export interface AiRouteTarget {
  targetId: number
  groupId: number
  targetRole: 'primary' | 'fallback' | 'canary'
  versionId?: number | null
  deploymentId?: number | null
  weight?: number
  status?: AiEnableStatus
}

export interface AiComputeNode {
  nodeId: number
  nodeName: string
  endpoint: string
  purpose: 'inference' | 'training' | 'general'
  status: 'online' | 'offline' | 'draining' | 'disabled'
  cpuCores?: number | null
  memoryMb?: number | null
  diskGb?: number | null
  osInfo?: string | null
  runtimeInfo?: Record<string, unknown>
  maxConcurrency?: number
  lastHeartbeat?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiTask {
  taskId: number
  taskUuid?: string
  taskType: AiTaskType
  taskName: string
  status: AiTaskStatus
  queueName?: string
  priority?: number
  progress?: number
  payload?: Record<string, unknown>
  result?: Record<string, unknown> | null
  errorMessage?: string | null
  leaseOwner?: string | null
  leaseUntil?: IsoTimestamp | null
  fencingToken?: number
  timeoutSeconds?: number | null
  maxRetry?: number
  retryCount?: number
  projectId?: number | null
  resourceId?: number | null
  userId?: number | null
  traceId?: string | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiTaskQuery extends AiPageQuery {
  taskType?: AiTaskType
  status?: AiTaskStatus
  queueName?: string
}

export interface AiTaskForm {
  taskType: AiTaskType
  taskName?: string
  queueName?: string
  resourceId?: EntityId | null
  payload?: Record<string, unknown>
  timeoutSeconds?: number | null
  maxRetry?: number
}
