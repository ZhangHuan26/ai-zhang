/**
 * 知识与应用类型契约：vectorstore, kb, document。
 * 与后端 module_ai VO 一一对应。
 */

import type { AiDataLevel, AiPageQuery, AiResourceBase } from './common.types'
import type { IsoTimestamp } from '../contracts'

export interface AiVectorStore {
  storeId: number
  storeName: string
  storeType: string
  endpoint?: string | null
  config?: Record<string, unknown>
  status?: '0' | '1'
  createTime?: IsoTimestamp | null
}

export interface AiVectorStoreForm {
  storeName: string
  storeType: string
  endpoint?: string | null
  config?: Record<string, unknown>
}

export type AiDataPolicy = 'local_only' | 'cloud_allowed' | 'masked_only' | 'no_external'

export interface AiKnowledgeBase extends AiResourceBase {
  vectorStoreId?: number | null
  embeddingModelAliasId?: number | null
  dataPolicy?: AiDataPolicy
  dataLevel?: AiDataLevel
  indexStatus?: 'building' | 'validating' | 'active' | 'retired' | 'failed'
}

export interface AiKnowledgeBaseForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  vectorStoreId?: number | null
  embeddingModelAliasId?: number | null
  dataPolicy?: AiDataPolicy
  dataLevel?: AiDataLevel
}

export interface AiDocument {
  documentId: number
  kbId: number
  title: string
  category?: string | null
  aclMode: 'inherit' | 'restricted'
  allowDownload: boolean
  activeVersionId?: number | null
  dataLevel?: AiDataLevel | null
  metadata?: Record<string, unknown>
  delFlag?: '0' | '2'
  createTime?: IsoTimestamp | null
}

export interface AiDocumentQuery extends AiPageQuery {
  kbId?: number
  keyword?: string
  aclMode?: 'inherit' | 'restricted'
  parseStatus?: 'pending' | 'processing' | 'success' | 'failed'
}

export interface AiDocumentForm {
  documentId?: number
  kbId: number
  title: string
  category?: string | null
  aclMode?: 'inherit' | 'restricted'
  allowDownload?: boolean
  dataLevel?: AiDataLevel | null
  chunkStrategy?: 'fixed' | 'paragraph' | 'title' | 'chapter' | 'semantic' | 'table'
}

export interface AiDocumentGrant {
  docGrantId?: number
  documentId: number
  userId?: number | null
  roleId?: number | null
  deptId?: number | null
  projectId?: number | null
  createTime?: IsoTimestamp | null
}

export interface AiDocumentVersion {
  docVersionId: number
  documentId: number
  versionNo: number
  fileId: string
  parseStatus: 'pending' | 'processing' | 'success' | 'failed'
  parser?: string | null
  parsedUri?: string | null
  pageCount?: number | null
  docMetadata?: Record<string, unknown>
  errorMessage?: string | null
  taskId?: number | null
  createTime?: IsoTimestamp | null
}

export interface AiChunk {
  chunkId: number
  docVersionId: number
  seqNo: number
  content: string
  tokenCount?: number | null
  metadata?: Record<string, unknown>
}

export interface AiRetrievalRequest {
  kbIds: number[]
  query: string
  topK?: number
}

export interface AiRetrievalResult {
  chunkId?: number
  documentId?: number
  documentTitle?: string
  content: string
  score?: number | null
  pageNo?: number | null
  kbId?: number
}
