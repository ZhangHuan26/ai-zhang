<!-- 数据密级彩色标签（字典 ai_data_level：public/internal/confidential/restricted）。 -->
<template>
  <span
    class="ai-level-tag"
    :class="[`is-${normalizedLevel}`, `is-${size}`, { 'is-plain': plain }]"
    :title="description"
  >
    <span class="ai-level-tag__dot" aria-hidden="true" />
    <span class="ai-level-tag__text">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { t } from '@/i18n'
import type { AiDataLevel } from '@/types/api/ai/common.types'

interface Props {
  level?: AiDataLevel | string | null
  size?: 'small' | 'default' | 'large'
  plain?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  level: 'internal',
  size: 'default',
  plain: false,
})

const LEVELS: AiDataLevel[] = ['public', 'internal', 'confidential', 'restricted']

const normalizedLevel = computed<AiDataLevel>(() => {
  const value = String(props.level || '').toLowerCase() as AiDataLevel
  return LEVELS.includes(value) ? value : 'internal'
})

const label = computed(() => {
  const value = String(props.level || '').toLowerCase() as AiDataLevel
  if (!LEVELS.includes(value)) return value || t('ai:common.unknown')
  return t(`ai:dataLevel.${value}`)
})

const description = computed(() => {
  const value = String(props.level || '').toLowerCase() as AiDataLevel
  return LEVELS.includes(value) ? t(`ai:dataLevel.${value}Desc`) : ''
})
</script>

<style scoped>
.ai-level-tag {
  --level-color: #2563eb;
  --level-bg: rgba(37, 99, 235, 0.1);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border: 1px solid color-mix(in srgb, var(--level-color) 32%, transparent);
  border-radius: 999px;
  background: linear-gradient(135deg, var(--level-bg), rgba(255, 255, 255, 0.55));
  color: var(--level-color);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
  backdrop-filter: blur(10px);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.ai-level-tag:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px color-mix(in srgb, var(--level-color) 22%, transparent);
}

.ai-level-tag.is-plain {
  background: transparent;
}

.ai-level-tag.is-small {
  padding: 1px 8px;
  font-size: 11px;
}

.ai-level-tag.is-large {
  padding: 5px 14px;
  font-size: 13px;
}

.ai-level-tag__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--level-color);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--level-color) 18%, transparent);
}

.ai-level-tag.is-public {
  --level-color: #15803d;
  --level-bg: rgba(21, 128, 61, 0.1);
}

.ai-level-tag.is-internal {
  --level-color: #1d4ed8;
  --level-bg: rgba(29, 78, 216, 0.1);
}

.ai-level-tag.is-confidential {
  --level-color: #b45309;
  --level-bg: rgba(180, 83, 9, 0.12);
}

.ai-level-tag.is-restricted {
  --level-color: #b91c1c;
  --level-bg: rgba(185, 28, 28, 0.12);
}
</style>
