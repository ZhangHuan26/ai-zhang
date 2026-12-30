<!-- 模型来源（本地/云端）+ 外发判定徽章（internal/allowed/masked/blocked + 原因）。 -->
<template>
  <span class="ai-egress-badges">
    <span
      v-if="showSource"
      class="ai-egress-badge"
      :class="sourceClass"
      :title="sourceDescription"
    >
      <svg viewBox="0 0 16 16" class="ai-egress-badge__icon" aria-hidden="true">
        <path
          v-if="isExternal === false"
          d="M2.5 8.2 6.4 12 13.5 4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          v-else-if="isExternal === true"
          d="M8 2.2v7.4m0 0 2.8-2.8M8 9.6 5.2 6.8M3 12.8h10"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          v-else
          d="M8 5v3.2m0 2.4h.01M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </svg>
      <span>{{ sourceLabel }}</span>
    </span>
    <span
      v-if="hasDecision"
      class="ai-egress-badge"
      :class="decisionClass"
      :title="decisionDescription"
    >
      <span class="ai-egress-badge__dot" aria-hidden="true" />
      <span>{{ decisionLabel }}</span>
    </span>
    <span v-if="!compact && resolvedReason" class="ai-egress-reason" :title="resolvedReason">
      {{ $t('ai:egress.reasonLabel') }}: {{ resolvedReason }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { t } from '@/i18n'
import type { AiEgressDecision } from '@/types/api/ai/common.types'

interface Props {
  isExternal?: boolean | null
  decision?: AiEgressDecision | string | null
  reason?: string | null
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isExternal: undefined,
  decision: null,
  reason: null,
  compact: false,
})

const DECISIONS: AiEgressDecision[] = ['internal', 'allowed', 'masked', 'blocked']

const showSource = computed(() => props.isExternal !== undefined)

const sourceLabel = computed(() => {
  if (props.isExternal === false) return t('ai:egress.local')
  if (props.isExternal === true) return t('ai:egress.cloud')
  return t('ai:egress.unknownSource')
})

const sourceDescription = computed(() => {
  if (props.isExternal === false) return t('ai:egress.decisionDesc.internal')
  if (props.isExternal === true) return t('ai:egress.cloud')
  return t('ai:egress.unknownSource')
})

const sourceClass = computed(() => {
  if (props.isExternal === false) return 'is-local'
  if (props.isExternal === true) return 'is-cloud'
  return 'is-unknown'
})

const normalizedDecision = computed<AiEgressDecision | null>(() => {
  const value = String(props.decision || '').toLowerCase() as AiEgressDecision
  return DECISIONS.includes(value) ? value : null
})

const hasDecision = computed(() => normalizedDecision.value !== null)

const decisionLabel = computed(() => {
  const value = normalizedDecision.value
  return value ? t(`ai:egress.decision.${value}`) : ''
})

const decisionDescription = computed(() => {
  const value = normalizedDecision.value
  if (!value) return ''
  const reason = resolvedReason.value
  const base = t(`ai:egress.decisionDesc.${value}`)
  return reason ? `${base} · ${reason}` : base
})

const decisionClass = computed(() => `is-${normalizedDecision.value || 'unknown'}`)

const resolvedReason = computed(() => (props.reason ? String(props.reason) : ''))
</script>

<style scoped>
.ai-egress-badges {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  vertical-align: middle;
}

.ai-egress-badge {
  --badge-color: #475569;
  --badge-bg: rgba(71, 85, 105, 0.09);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border: 1px solid color-mix(in srgb, var(--badge-color) 28%, transparent);
  border-radius: 8px;
  background: linear-gradient(135deg, var(--badge-bg), rgba(255, 255, 255, 0.6));
  color: var(--badge-color);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
  backdrop-filter: blur(10px);
}

.ai-egress-badge__icon {
  width: 13px;
  height: 13px;
  flex: none;
}

.ai-egress-badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 16%, transparent);
}

.ai-egress-badge.is-local,
.ai-egress-badge.is-internal {
  --badge-color: #0f766e;
  --badge-bg: rgba(15, 118, 110, 0.1);
}

.ai-egress-badge.is-cloud,
.ai-egress-badge.is-allowed {
  --badge-color: #1d4ed8;
  --badge-bg: rgba(29, 78, 216, 0.1);
}

.ai-egress-badge.is-masked {
  --badge-color: #b45309;
  --badge-bg: rgba(180, 83, 9, 0.12);
}

.ai-egress-badge.is-blocked {
  --badge-color: #b91c1c;
  --badge-bg: rgba(185, 28, 28, 0.12);
}

.ai-egress-badge.is-unknown {
  --badge-color: #64748b;
  --badge-bg: rgba(100, 116, 139, 0.1);
}

.ai-egress-reason {
  max-width: 260px;
  overflow: hidden;
  color: #64748b;
  font-size: 12px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
