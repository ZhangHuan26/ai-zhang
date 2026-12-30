<!-- 高危动作（删除/发布/下线/回滚/吊销/冲正）影响分析二次确认弹窗。 -->
<template>
  <el-dialog
    :model-value="modelValue"
    :title="title || $t('ai:confirm.title')"
    width="560px"
    :close-on-click-modal="false"
    :close-on-press-escape="!loading"
    align-center
    class="ai-confirm-dialog"
    @update:model-value="handleVisible"
    @closed="handleClosed"
  >
    <div class="ai-confirm" :class="{ 'is-danger': danger }">
      <div class="ai-confirm__banner">
        <span class="ai-confirm__banner-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path
              d="M12 3.5 21 19.5H3L12 3.5Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linejoin="round"
            />
            <path
              d="M12 9.5v4.5m0 2.6h.01"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
        </span>
        <div>
          <p class="ai-confirm__banner-title">
            <template v-if="targetName">{{ targetName }}</template>
            <template v-else>{{ danger ? $t('ai:confirm.dangerDefault') : $t('ai:confirm.confirmHint') }}</template>
          </p>
          <p class="ai-confirm__banner-text">{{ $t('ai:confirm.confirmHint') }}</p>
        </div>
      </div>

      <div class="ai-confirm__section">
        <h4 class="ai-confirm__section-title">{{ $t('ai:confirm.impactTitle') }}</h4>
        <ul v-if="impactItems.length > 0" class="ai-confirm__impacts">
          <li
            v-for="(item, index) in impactItems"
            :key="`${item.label}-${index}`"
            class="ai-confirm__impact"
            :class="{ 'is-danger': item.danger || danger }"
          >
            <span class="ai-confirm__impact-dot" aria-hidden="true" />
            <div class="ai-confirm__impact-body">
              <span class="ai-confirm__impact-label">{{ item.label }}</span>
              <span v-if="item.value" class="ai-confirm__impact-value">{{ item.value }}</span>
              <span v-if="item.detail" class="ai-confirm__impact-detail">{{ item.detail }}</span>
            </div>
          </li>
        </ul>
        <p v-else class="ai-confirm__empty">{{ $t('ai:confirm.impactEmpty') }}</p>
      </div>

      <div v-if="needsTyping" class="ai-confirm__typing">
        <label class="ai-confirm__typing-label" :for="typingInputId">
          {{ $t('ai:confirm.typeToConfirm', { text: effectiveConfirmText }) }}
        </label>
        <input
          :id="typingInputId"
          v-model="typedText"
          class="ai-confirm__typing-input"
          type="text"
          autocomplete="off"
          :placeholder="effectiveConfirmText"
          :disabled="loading"
        />
      </div>
    </div>

    <template #footer>
      <div class="ai-confirm__footer">
        <button
          type="button"
          class="ai-confirm__btn is-cancel"
          :disabled="loading"
          @click="handleCancel"
        >
          {{ cancelText || $t('ai:confirm.cancelButton') }}
        </button>
        <button
          type="button"
          class="ai-confirm__btn"
          :class="danger ? 'is-danger' : 'is-primary'"
          :disabled="loading || !canConfirm"
          @click="handleConfirm"
        >
          <span v-if="loading" class="ai-confirm__btn-spinner" aria-hidden="true" />
          {{
            confirmButtonText ||
            $t('ai:confirm.confirmButton', {
              action: actionName || $t('ai:confirm.actionDefault'),
            })
          }}
        </button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { AiConfirmImpactItem } from '@/types/api/ai/common.types'

interface Props {
  modelValue: boolean
  title?: string
  actionName?: string
  targetName?: string
  impacts?: AiConfirmImpactItem[]
  danger?: boolean
  loading?: boolean
  requireTyping?: boolean
  confirmText?: string
  confirmButtonText?: string
  cancelText?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  actionName: '',
  targetName: '',
  impacts: () => [],
  danger: true,
  loading: false,
  requireTyping: false,
  confirmText: '',
  confirmButtonText: '',
  cancelText: '',
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
  cancel: []
}>()

const typedText = ref('')
const typingInputId = `ai-confirm-${Math.random().toString(36).slice(2, 10)}`

const impactItems = computed<AiConfirmImpactItem[]>(() => props.impacts || [])
const effectiveConfirmText = computed(() => props.confirmText || props.targetName || '')
const needsTyping = computed(
  () => Boolean(props.requireTyping || props.confirmText) && effectiveConfirmText.value.length > 0,
)
const canConfirm = computed(() => {
  if (!needsTyping.value) return true
  return typedText.value.trim() === effectiveConfirmText.value.trim()
})

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) typedText.value = ''
  },
)

function handleVisible(value: boolean) {
  if (props.loading && !value) return
  emit('update:modelValue', value)
}

function handleClosed() {
  typedText.value = ''
}

function handleCancel() {
  if (props.loading) return
  emit('cancel')
  emit('update:modelValue', false)
}

function handleConfirm() {
  if (props.loading || !canConfirm.value) return
  emit('confirm')
}
</script>

<style scoped>
.ai-confirm {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ai-confirm__banner {
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid rgba(37, 99, 235, 0.18);
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.07), rgba(255, 255, 255, 0.72));
  backdrop-filter: blur(12px);
}

.ai-confirm.is-danger .ai-confirm__banner {
  border-color: rgba(185, 28, 28, 0.2);
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.08), rgba(255, 255, 255, 0.72));
}

.ai-confirm__banner-icon {
  flex: none;
  display: inline-flex;
  color: #1d4ed8;
}

.ai-confirm.is-danger .ai-confirm__banner-icon {
  color: #b91c1c;
}

.ai-confirm__banner-icon svg {
  width: 22px;
  height: 22px;
}

.ai-confirm__banner-title {
  margin: 0 0 4px;
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.55;
}

.ai-confirm__banner-text {
  margin: 0;
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
}

.ai-confirm__section-title {
  margin: 0 0 8px;
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.ai-confirm__section-title::before {
  content: '';
  display: inline-block;
  width: 3px;
  height: 11px;
  margin-right: 6px;
  border-radius: 2px;
  background: #2563eb;
  vertical-align: -1px;
}

.ai-confirm.is-danger .ai-confirm__section-title::before {
  background: #dc2626;
}

.ai-confirm__impacts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ai-confirm__impact {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.ai-confirm__impact-dot {
  flex: none;
  width: 6px;
  height: 6px;
  margin-top: 6px;
  border-radius: 50%;
  background: #2563eb;
}

.ai-confirm__impact.is-danger .ai-confirm__impact-dot {
  background: #dc2626;
}

.ai-confirm__impact-body {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  min-width: 0;
}

.ai-confirm__impact-label {
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
}

.ai-confirm__impact-value {
  color: #1d4ed8;
  font-size: 13px;
  font-weight: 600;
}

.ai-confirm__impact.is-danger .ai-confirm__impact-value {
  color: #b91c1c;
}

.ai-confirm__impact-detail {
  width: 100%;
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
}

.ai-confirm__empty {
  margin: 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.08);
  color: #64748b;
  font-size: 12px;
}

.ai-confirm__typing {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ai-confirm__typing-label {
  color: #334155;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.6;
}

.ai-confirm__typing-input {
  padding: 9px 12px;
  border: 1px solid rgba(148, 163, 184, 0.38);
  border-radius: 10px;
  outline: none;
  background: rgba(255, 255, 255, 0.86);
  color: #0f172a;
  font-size: 13px;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-confirm__typing-input:focus {
  border-color: rgba(185, 28, 28, 0.5);
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.ai-confirm__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ai-confirm__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 96px;
  padding: 9px 18px;
  border: 1px solid transparent;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-confirm__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.ai-confirm__btn.is-cancel {
  border-color: rgba(148, 163, 184, 0.32);
  background: rgba(255, 255, 255, 0.8);
  color: #475569;
}

.ai-confirm__btn.is-primary {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.22);
}

.ai-confirm__btn.is-danger {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: #fff;
  box-shadow: 0 8px 20px rgba(220, 38, 38, 0.22);
}

.ai-confirm__btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.ai-confirm__btn-spinner {
  width: 13px;
  height: 13px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ai-confirm-spin 0.8s linear infinite;
}

@keyframes ai-confirm-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
