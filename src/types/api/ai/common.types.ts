/**
 * AI 能力中心公共类型契约。
 * 与后端 module_ai entity/enums.py、common_vo.py 一一对应。
 */

import type { EntityId, IsoTimestamp, PageQuery } from '../contracts'

export type AiEnableStatus = '0' | '1'
export type AiEnvironment = 'dev' | 'test' | 'prod'
export type AiDataLevel = 'public' | 'internal' | 'confidential' | 'restricted'

export type AiResourceType =
  | 'project'
  | 'model'
  | 'model_alias'
  | 'dataset'
  | 'knowledge_base'
  | 'prompt'
  | 'agent'
  | 'tool'
  | 'mcp_server'
  | 'workflow'
  | 'data_source'

export type AiGrantPermission =
  | 'view'
  | 'use'
  | 'edit'
  | 'maintain'
  | 'download'
  | 'publish'
  | 'delete'
  | 'manage'

export type AiEgressDecision = 'internal' | 'allowed' | 'masked' | 'blocked'
export type AiCallStatus = 'success' | 'failed' | 'rejected' | 'timeout' | 'interrupted'
export type AiSeverity = 'info' | 'warning' | 'critical'
export type AiReviewStatus = 'pending' | 'approved' | 'rejected'

export type AiTaskType =
  | 'model_download'
  | 'model_import'
  | 'model_deploy'
  | 'model_eval'
  | 'model_train'
  | 'file_parse'
  | 'ocr'
  | 'chunk'
  | 'embedding'
  | 'index_rebuild'
  | 'batch_infer'
  | 'async_infer'
  | 'agent_run'
  | 'workflow_run'
  | 'data_sync'
  | 'data_process'

export type AiTaskStatus =
  | 'pending'
  | 'queued'
  | 'running'
  | 'success'
  | 'failed'
  | 'timeout'
  | 'cancelling'
  | 'cancelled'

export type AiPublishStatus = 'draft' | 'testing' | 'published' | 'disabled'
export type AiDeploymentState = 'pending' | 'deploying' | 'running' | 'stopped' | 'failed' | 'unloaded'
export type AiHealthStatus = 'unknown' | 'healthy' | 'degraded' | 'unhealthy'

export interface AiPageQuery extends PageQuery {
  pageNum?: number
  pageSize?: number
}

export interface AiPageResult<T> {
  rows: T[]
  total: number
  pageNum: number
  pageSize: number
  hasNext: boolean
}

export interface AiResourceBase {
  resourceId: number
  resourceType: AiResourceType
  resourceCode: string
  resourceName: string
  description?: string | null
  category?: string | null
  tags?: string[]
  ownerUserId?: number | null
  deptId?: number | null
  dataLevel?: AiDataLevel
  status?: AiEnableStatus
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export interface AiIdModel {
  id: EntityId
}

export interface AiIdsModel {
  ids: EntityId[]
}

export interface AiStatusUpdate {
  id: EntityId
  status: AiEnableStatus
}

export interface AiOption<T = string> {
  label: string
  value: T
  disabled?: boolean
  tagType?: 'primary' | 'success' | 'info' | 'warning' | 'danger'
}

export interface AiTaskProgress {
  taskId: EntityId
  taskType: AiTaskType
  taskName: string
  status: AiTaskStatus
  progress: number
  errorMessage?: string | null
}

export interface AiTaskLogLine {
  logId?: EntityId
  taskId?: EntityId
  level: 'info' | 'warn' | 'error'
  message: string
  logTime?: IsoTimestamp
}

export interface AiSseMessage<T = unknown> {
  id?: string
  event?: string
  data: string
  json?: T
}

export interface AiConfirmImpactItem {
  label: string
  value?: string
  detail?: string
  danger?: boolean
}

export type AiPrincipalType = 'user' | 'role' | 'dept' | 'project'
