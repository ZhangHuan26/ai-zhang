/**
 * AI 接入管理类型契约：project, apikey, grant, developer。
 * 与后端 module_ai VO 一一对应。
 */

import type { AiEnvironment, AiGrantPermission, AiPageQuery } from './common.types'
import type { EntityId, IsoTimestamp } from '../contracts'

export type AiApiKeyScopeMode = 'inherit' | 'restricted'
export type AiApiKeyStatus = 'active' | 'disabled' | 'rotating' | 'revoked'

export interface AiProject {
  resourceId: number
  resourceCode: string
  resourceName: string
  description?: string | null
  deptId?: number | null
  dataLevel?: 'public' | 'internal' | 'confidential' | 'restricted'
  status?: '0' | '1'
  requireEndUser?: boolean
  callbackUrl?: string | null
  allowModelDiscovery?: boolean
  assertionPublicKey?: string | null
  createTime?: IsoTimestamp | null
  updateTime?: IsoTimestamp | null
}

export interface AiProjectQuery extends AiPageQuery {
  keyword?: string
  status?: '0' | '1'
  dataLevel?: 'public' | 'internal' | 'confidential' | 'restricted'
}

export interface AiProjectForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  deptId?: number | null
  dataLevel?: 'public' | 'internal' | 'confidential' | 'restricted'
  requireEndUser?: boolean
  callbackUrl?: string | null
  allowModelDiscovery?: boolean
  status?: '0' | '1'
}

export interface AiApiKey {
  keyId: number
  projectId?: number
  keyName: string
  environment: AiEnvironment
  keyPrefix?: string
  keyLast4?: string
  scopeMode: AiApiKeyScopeMode
  status: AiApiKeyStatus
  expireTime?: IsoTimestamp | null
  graceExpireTime?: IsoTimestamp | null
  lastUsedTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiApiKeyQuery extends AiPageQuery {
  projectId?: number
  environment?: AiEnvironment
  status?: AiApiKeyStatus
}

export interface AiApiKeyForm {
  keyName: string
  environment: AiEnvironment
  scopeMode: AiApiKeyScopeMode
  resourceIds?: EntityId[]
  expireTime?: string | null
}

export interface AiApiKeyCreated {
  keyId: number
  key: string
  keyPrefix: string
  keyLast4: string
  keyName: string
  environment: AiEnvironment
}

export interface AiApiKeyScope {
  scopeId?: number
  keyId: number
  resourceId: number
  createTime?: IsoTimestamp | null
}

export interface AiResourceGrant {
  grantId?: number
  resourceId: number
  resourceName?: string
  resourceType?: string
  permission: AiGrantPermission
  userId?: number | null
  userName?: string | null
  roleId?: number | null
  roleName?: string | null
  deptId?: number | null
  deptName?: string | null
  projectId?: number | null
  projectName?: string | null
  includeChildren?: boolean
  expireTime?: IsoTimestamp | null
  status?: '0' | '1'
  createBy?: string | null
  createTime?: IsoTimestamp | null
  updateBy?: string | null
  updateTime?: IsoTimestamp | null
}

export interface AiResourceGrantForm {
  resourceId?: number
  grantId?: number
  permission: AiGrantPermission
  principalType: 'user' | 'role' | 'dept' | 'project'
  principalId?: number | null
  includeChildren?: boolean
  expireTime?: string | null
}

export interface AiResourceGrantQuery extends AiPageQuery {
  resourceId?: number
  permission?: AiGrantPermission
  principalType?: 'user' | 'role' | 'dept' | 'project'
}

export interface AiResourceGrantSubmitPayload {
  resourceId: number | null
  grants: AiResourceGrantForm[]
  removedGrantIds: number[]
}

export interface AiDeveloperResource {
  resourceId: number
  resourceType: string
  resourceCode: string
  resourceName: string
  description?: string | null
}
