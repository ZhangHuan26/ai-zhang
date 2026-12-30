/**
 * 数据与资产类型契约：datasource, file。
 * 与后端 module_ai VO 一一对应。
 */

import type { AiPageQuery, AiResourceBase } from './common.types'
import type { IsoTimestamp } from '../contracts'

export type AiDataSourceType =
  | 'mysql'
  | 'postgresql'
  | 'sqlserver'
  | 'oracle'
  | 'http_api'
  | 'business_api'
  | 'other'

export interface AiDataSource extends AiResourceBase {
  sourceType?: AiDataSourceType
  endpoint?: string | null
  secretId?: number | null
  connectStatus?: 'unknown' | 'healthy' | 'degraded' | 'unhealthy'
  lastCheckTime?: IsoTimestamp | null
}

export interface AiDataSourceQuery extends AiPageQuery {
  sourceType?: AiDataSourceType
  connectStatus?: string
  keyword?: string
}

export interface AiDataSourceForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  sourceType: AiDataSourceType
  endpoint?: string | null
  secretId?: number | null
}

export interface AiDataSourceObject {
  objectId: number
  sourceId: number
  objectType: 'database' | 'table' | 'column' | 'endpoint'
  objectName: string
  parentObjectId?: number | null
  businessName?: string | null
  sensitiveLevel?: string | null
  metadata?: Record<string, unknown>
  createTime?: IsoTimestamp | null
}

export interface AiDataSourceRowPolicy {
  policyId: number
  sourceId: number
  objectId?: number | null
  projectId?: number | null
  roleId?: number | null
  userAttribute?: string | null
  rowFilter?: string | null
  columnMask?: Record<string, unknown> | null
  status?: '0' | '1'
}

export interface AiDataQueryRequest {
  dataSourceId: number
  sql: string
  params?: Record<string, unknown>
  maxRows?: number
}

export interface AiDataSourceQueryLog {
  queryLogId: number
  sourceId: number
  userId?: number | null
  projectId?: number | null
  sqlHash?: string
  durationMs?: number | null
  rowCount?: number | null
  status?: string
  createTime?: IsoTimestamp | null
}

export interface AiFileAsset {
  fileId: string
  fileName?: string | null
  category: 'general' | 'knowledge' | 'dataset' | 'model' | 'artifact' | 'prompt' | 'agent' | 'workflow' | 'temporary'
  fileGroupId: string
  versionNo: number
  scanStatus: 'pending' | 'passed' | 'failed' | 'review'
  scanDetail?: Record<string, unknown> | null
  accessType?: 'public' | 'private'
  fileSize?: number | null
  archivedTime?: IsoTimestamp | null
  createBy?: string | null
  createTime?: IsoTimestamp | null
}

export interface AiFileAssetQuery extends AiPageQuery {
  fileName?: string
  category?: AiFileAsset['category']
  scanStatus?: AiFileAsset['scanStatus']
}
