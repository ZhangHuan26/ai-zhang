/**
 * 训练工厂类型契约：dataset, sample, training, evaluation。
 * 与后端 module_ai VO 一一对应。
 */

import type { AiDataLevel, AiPageQuery, AiResourceBase, AiReviewStatus } from './common.types'
import type { IsoTimestamp } from '../contracts'

export interface AiDataset extends AiResourceBase {
  dataLevel?: AiDataLevel
}

export interface AiDatasetForm {
  resourceCode?: string
  resourceName?: string
  description?: string | null
  dataLevel?: AiDataLevel
}

export interface AiDatasetQuery extends AiPageQuery {
  keyword?: string
  dataLevel?: AiDataLevel
}

export interface AiDatasetVersion {
  datasetVersionId: number
  datasetId: number
  versionNo: string
  description?: string | null
  status: 'draft' | 'checking' | 'frozen' | 'archived'
  sampleCount?: number | null
  createTime?: IsoTimestamp | null
}

export interface AiDatasetVersionForm {
  datasetId?: number
  versionNo?: string
  description?: string | null
}

export interface AiSample {
  sampleId: number
  datasetVersionId: number
  origin: 'upload' | 'business_api' | 'annotation' | 'public' | 'third_party' | 'generated' | 'feedback'
  split: 'unassigned' | 'train' | 'validation' | 'test'
  content?: string
  metadata?: Record<string, unknown>
  createTime?: IsoTimestamp | null
}

export interface AiSampleForm {
  datasetVersionId?: number
  origin?: AiSample['origin']
  split?: AiSample['split']
  content: string
  metadata?: Record<string, unknown>
}

export interface AiSampleQuery extends AiPageQuery {
  datasetVersionId?: number
  split?: AiSample['split']
  origin?: AiSample['origin']
}

export interface AiTrainingJob {
  jobId: number
  taskId?: number | null
  datasetVersionId: number
  baseVersionId: number
  trainMethod?: string
  hyperParams?: Record<string, unknown>
  outputVersionId?: number | null
  status: string
  gpuNodeId?: number | null
  startTime?: IsoTimestamp | null
  endTime?: IsoTimestamp | null
  createTime?: IsoTimestamp | null
}

export interface AiTrainingJobForm {
  datasetVersionId?: number
  baseVersionId?: number
  trainMethod: 'sft' | 'lora' | 'qlora' | 'dpo' | 'pretrain' | 'full' | 'scratch'
  hyperParams?: Record<string, unknown>
  outputVersionName?: string
}

export interface AiTrainingJobQuery extends AiPageQuery {
  status?: string
}

export interface AiTrainingMetric {
  metricId: number
  jobId: number
  stepNo: number
  metricName: string
  metricValue: number
  recordTime?: IsoTimestamp | null
}

export interface AiEvaluation {
  evaluationId: number
  versionId: number
  datasetVersionId?: number | null
  taskId?: number | null
  metrics?: Record<string, unknown>
  passed?: boolean
  reviewStatus?: AiReviewStatus
  reviewerId?: number | null
  reviewComment?: string | null
  createTime?: IsoTimestamp | null
}

export interface AiEvaluationForm {
  versionId?: number
  datasetVersionId?: number | null
  metrics?: Record<string, unknown>
}
