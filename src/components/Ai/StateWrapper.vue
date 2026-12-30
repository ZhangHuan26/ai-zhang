<!-- 统一封装 加载中 / 空数据 / 无权限(403) / 请求失败 四种状态视图。 -->
<template>
  <div class="ai-state" :style="containerStyle">
    <div v-if="loading" class="ai-state__panel" role="status" aria-live="polite">
      <slot name="loading">
        <span class="ai-state__spinner" aria-hidden="true" />
        <p class="ai-state__title">{{ resolvedLoadingTitle }}</p>
        <p v-if="loadingDesc" class="ai-state__desc">{{ loadingDesc }}</p>
      </slot>
    </div>
    <div v-else-if="forbidden" class="ai-state__panel is-forbidden" role="alert">
      <slot name="forbidden">
        <span class="ai-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M12 3 4.5 6.2v5.3c0 4.5 3 8.2 7.5 9.5 4.5-1.3 7.5-5 7.5-9.5V6.2L12 3Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path
              d="M12 8.5v4.2m0 2.6h.01"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
        </span>
        <p class="ai-state__title">{{ resolvedForbiddenTitle }}</p>
        <p class="ai-state__desc">{{ forbiddenDesc }}</p>
        <slot name="forbidden-actions" />
      </slot>
    </div>
    <div v-else-if="hasError" class="ai-state__panel is-error" role="alert">
      <slot name="error" :error="error" :retry="handleRetry">
        <span class="ai-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path
              d="M12 7.5v5m0 3h.01"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </span>
        <p class="ai-state__title">{{ resolvedErrorTitle }}</p>
        <p class="ai-state__desc">{{ errorMessage || errorDesc }}</p>
        <button type="button" class="ai-state__action" @click="handleRetry">
          {{ $t('ai:state.retry') }}
        </button>
      </slot>
    </div>
    <div v-else-if="empty" class="ai-state__panel is-empty">
      <slot name="empty">
        <span class="ai-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5v-7Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <path
              d="M4 8.5 12 13l8-4.5M12 13v7"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        <p class="ai-state__title">{{ resolvedEmptyTitle }}</p>
        <p v-if="emptyDesc" class="ai-state__desc">{{ emptyDesc }}</p>
      </slot>
    </div>
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { t } from '@/i18n'

interface Props {
  loading?: boolean
  forbidden?: boolean
  error?: string | Error | Record<string, unknown> | null
  empty?: boolean
  loadingTitle?: string
  loadingDesc?: string
  emptyTitle?: string
  emptyDesc?: string
  forbiddenTitle?: string
  forbiddenDesc?: string
  errorTitle?: string
  errorDesc?: string
  minHeight?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  forbidden: false,
  error: null,
  empty: false,
  loadingTitle: '',
  loadingDesc: '',
  emptyTitle: '',
  emptyDesc: '',
  forbiddenTitle: '',
  forbiddenDesc: '',
  errorTitle: '',
  errorDesc: '',
  minHeight: '220px',
})

const emit = defineEmits<{
  retry: []
}>()

const hasError = computed(() => {
  if (props.error === null || props.error === undefined) return false
  if (typeof props.error === 'string') return props.error.trim().length > 0
  return true
})

const errorMessage = computed(() => {
  if (typeof props.error === 'string') return props.error
  if (props.error instanceof Error) return props.error.message
  if (props.error && typeof props.error === 'object') {
    const record = props.error as Record<string, unknown>
    const candidate = record.message ?? record.msg ?? record.detail
    if (typeof candidate === 'string') return candidate
  }
  return ''
})

const resolvedLoadingTitle = computed(() => props.loadingTitle || t('ai:state.loadingTitle'))
const resolvedEmptyTitle = computed(() => props.emptyTitle || t('ai:state.emptyTitle'))
const resolvedForbiddenTitle = computed(
  () => props.forbiddenTitle || t('ai:state.forbiddenTitle')
)
const resolvedErrorTitle = computed(() => props.errorTitle || t('ai:state.errorTitle'))
const resolvedForbiddenDesc = computed(() => props.forbiddenDesc || t('ai:state.forbiddenDesc'))
const resolvedErrorDesc = computed(() => props.errorDesc || t('ai:state.errorDesc'))
const containerStyle = computed(() => ({ minHeight: props.minHeight }))

function handleRetry() {
  emit('retry')
}
</script>

<style scoped>
.ai-state {
  display: flex;
  align-items: stretch;
  justify-content: center;
  width: 100%;
}

.ai-state__panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 36px 24px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 18px;
  background:
    linear-gradient(145deg, rgba(255, 255, 255, 0.82), rgba(255, 255, 255, 0.56)),
    rgba(255, 255, 255, 0.35);
  box-shadow:
    0 12px 32px rgba(15, 23, 42, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
  color: #334155;
  text-align: center;
  backdrop-filter: blur(18px) saturate(140%);
}

.ai-state__spinner {
  width: 34px;
  height: 34px;
  border: 3px solid rgba(37, 99, 235, 0.14);
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: ai-state-spin 0.85s linear infinite;
}

.ai-state__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: rgba(100, 116, 139, 0.08);
  color: #64748b;
}

.ai-state__icon svg {
  width: 28px;
  height: 28px;
}

.ai-state__panel.is-forbidden .ai-state__icon {
  background: rgba(180, 83, 9, 0.1);
  color: #b45309;
}

.ai-state__panel.is-error .ai-state__icon {
  background: rgba(185, 28, 28, 0.1);
  color: #b91c1c;
}

.ai-state__title {
  margin: 0;
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.ai-state__desc {
  max-width: 420px;
  margin: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.65;
}

.ai-state__action {
  margin-top: 6px;
  padding: 7px 18px;
  border: 1px solid rgba(37, 99, 235, 0.28);
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(255, 255, 255, 0.7));
  color: #1d4ed8;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-state__action:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.16);
}

@keyframes ai-state-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
