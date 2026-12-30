/**
 * 运营治理类型契约：usage, quota, billing, calllog, audit, security, monitor, alert, backup, license。
 * 与后端 module_ai VO 一一对应。
 */

import type {
  AiDataLevel,
  AiEgressDecision,
  AiEnvironment,
  AiPageQuery,
  AiReviewStatus,
  AiSeverity,
} from './common.types'
import type { DateRangeQuery, EntityId, IsoTimestamp } from '../contracts'

export interface AiCallLog {
  callId: number
  requestId?: string
  traceId: string
  callType: string
  projectId?: number | null
  keyId?: number | null
  environment?: AiEnvironment | null
  userId?: number | null
  deptId?: number | null
  aliasId?: number | null
  versionId?: number | null
  deploymentId?: number | null
  providerId?: number | null
  resourceId?: number | null
  inputTokens?: number | null
  outputTokens?: number | null
  totalTokens?: number | null
  usageSource?: 'actual' | 'estimated' | 'unknown'
  isExternal: boolean
  dataLevel?: AiDataLevel | null
  egressDecision?: AiEgressDecision | null
  egressReason?: string | null
  isFallback?: boolean
  isCanary?: boolean
  latencyMs?: number | null
  firstTokenMs?: number | null
  status: string
  errorCode?: string | null
  errorMessage?: string | null
  requestTime?: IsoTimestamp | null
}

export interface AiCallLogQuery extends AiPageQuery, DateRangeQuery {
  callType?: string
  status?: string
  projectId?: number
  isExternal?: boolean
}

export interface AiUsageRecord {
  usageId: number
  usageKey: string
  meterType: string
  quantity: number
  usageSource: 'actual' | 'estimated' | 'unknown'
  callId?: number | null
  taskId?: number | null
  projectId?: number | null
  userId?: number | null
  deptId?: number | null
  resourceId?: number | null
  providerId?: number | null
  occurredTime?: IsoTimestamp | null
}

export interface AiUsageQuery extends AiPageQuery, DateRangeQuery {
  projectId?: number
  meterType?: string
}

export interface AiQuotaPolicy {
  policyId: number
  policyName: string
  projectId?: number | null
  resourceId?: number | null
  userId?: number | null
  keyId?: number | null
  deptId?: number | null
  roleId?: number | null
  meterType: string
  period: 'request' | 'day' | 'month' | 'total' | 'concurrent'
  limitValue: number
  alertPercent: number
  action: 'reject' | 'queue' | 'alert'
  status?: '0' | '1'
  createTime?: IsoTimestamp | null
}

export interface AiQuotaPolicyForm {
  policyId?: number
  policyName: string
  projectId?: number | null
  resourceId?: number | null
  userId?: number | null
  keyId?: number | null
  deptId?: number | null
  roleId?: number | null
  meterType: string
  period: AiQuotaPolicy['period']
  limitValue: number
  alertPercent?: number
  action?: AiQuotaPolicy['action']
}

export interface AiQuotaCounter {
  policyId: number
  periodStart: IsoTimestamp
  usedValue: number
  reservedValue: number
  updateTime?: IsoTimestamp | null
}

export interface AiPriceRule {
  ruleId: number
  ruleCode: string
  ruleVersion: number
  costType: string
  meterType: string
  providerId?: number | null
  resourceId?: number | null
  unitQuantity: number
  unitPrice: number
  currency: string
  effectiveFrom?: IsoTimestamp | null
  effectiveTo?: IsoTimestamp | null
  status?: '0' | '1'
}

export interface AiPriceRuleForm {
  ruleCode: string
  ruleVersion?: number
  costType: string
  meterType: string
  providerId?: number | null
  resourceId?: number | null
  unitQuantity?: number
  unitPrice: number
  currency?: string
  effectiveFrom?: string | null
  effectiveTo?: string | null
}

export interface AiCostRecord {
  costId: number
  usageId?: number | null
  ruleId?: number | null
  costType: string
  unitPrice: number
  amount: number
  currency: string
  createTime?: IsoTimestamp | null
}

export interface AiSecurityEvent {
  eventId: number
  policyId?: number | null
  traceId?: string | null
  userId?: number | null
  projectId?: number | null
  action: 'allow' | 'mask' | 'block' | 'review' | 'record'
  severity: AiSeverity
  summary: string
  reviewStatus: AiReviewStatus
  reviewedBy?: string | null
  reviewTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiSecurityEventQuery extends AiPageQuery {
  action?: AiSecurityEvent['action']
  severity?: AiSeverity
  reviewStatus?: AiReviewStatus
}

export interface AiAuditLog {
  auditId: number
  eventType: string
  objectType: string
  objectId?: string | null
  userId?: number | null
  userName: string
  ipAddress?: string | null
  detail?: Record<string, unknown>
  traceId?: string | null
  prevHash?: string | null
  rowHash?: string | null
  createTime?: IsoTimestamp | null
}

export interface AiAuditLogQuery extends AiPageQuery {
  eventType?: string
  objectType?: string
  objectId?: string
}

export interface AiAlertRule {
  ruleId: number
  ruleName: string
  alertType: string
  severity: AiSeverity
  conditionConfig?: Record<string, unknown>
  notifyConfig?: Record<string, unknown>
  silenceSeconds: number
  status?: '0' | '1'
  createTime?: IsoTimestamp | null
}

export interface AiAlertEvent {
  eventId: number
  ruleId?: number | null
  alertType: string
  severity: AiSeverity
  title: string
  content?: string | null
  targetType?: string | null
  targetId?: string | null
  status: 'open' | 'acknowledged' | 'resolved'
  notifyStatus: 'pending' | 'sent' | 'failed' | 'skipped'
  notifyError?: string | null
  handledBy?: string | null
  handledTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiServiceHealth {
  component: string
  instanceName: string
  healthStatus: 'unknown' | 'healthy' | 'degraded' | 'unhealthy'
  metrics?: Record<string, unknown>
  checkTime?: IsoTimestamp | null
}

export interface AiBackupRecord {
  backupId: number
  consistencyGroup?: string
  backupType: 'database' | 'file' | 'model' | 'artifact' | 'vector' | 'config' | 'full'
  status: string
  storageUri?: string | null
  sizeBytes?: number | null
  sha256?: string | null
  appVersion?: string | null
  createTime?: IsoTimestamp | null
}

export interface AiLicense {
  licenseId: number
  licenseNo: string
  edition: string
  features?: string[]
  maxUsers?: number | null
  maxNodes?: number | null
  maxDeployments?: number | null
  otherLimits?: Record<string, unknown>
  validFrom: IsoTimestamp
  validTo?: IsoTimestamp | null
  status: 'active' | 'expired' | 'revoked' | 'invalid'
  createTime?: IsoTimestamp | null
}

export interface AiEgressCheckRequest {
  versionId?: number | null
  deploymentId?: number | null
  aliasId?: number | null
  userId?: number | null
  projectId?: number | null
  resources?: EntityId[]
  documents?: EntityId[]
  contentLevel?: AiDataLevel
  text?: string | null
}

export interface AiEgressCheckResponse {
  decision: AiEgressDecision
  allowed: boolean
  reason?: string | null
  dataLevel: AiDataLevel
  maskedText?: string | null
}
