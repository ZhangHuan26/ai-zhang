<!-- API Key 创建/轮换明文一次性弹窗（带复制按钮与安全提醒）。 -->
<template>
  <el-dialog
    :model-value="modelValue"
    :title="title || $t('ai:apiKey.title')"
    width="580px"
    :close-on-click-modal="false"
    :close-on-press-escape="!loading"
    align-center
    class="ai-secret-dialog"
    @update:model-value="handleVisible"
    @closed="handleClosed"
  >
    <div class="ai-secret-modal">
      <div class="ai-secret-modal__alert" role="alert">
        <span class="ai-secret-modal__alert-icon" aria-hidden="true">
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
          <p class="ai-secret-modal__alert-title">{{ $t('ai:apiKey.once') }}</p>
          <p class="ai-secret-modal__alert-text">{{ $t('ai:apiKey.warning') }}</p>
        </div>
      </div>

      <div v-if="keyName || prefix || last4" class="ai-secret-modal__meta">
        <span v-if="keyName" class="ai-secret-modal__chip">{{ keyName }}</span>
        <span v-if="prefix" class="ai-secret-modal__chip is-mono">
          {{ $t('ai:apiKey.prefix') }}: {{ prefix }}
        </span>
        <span v-if="last4" class="ai-secret-modal__chip is-mono">
          {{ $t('ai:apiKey.last4') }}: ****{{ last4 }}
        </span>
      </div>

      <div class="ai-secret-modal__key-block">
        <span class="ai-secret-modal__key-label">{{ $t('ai:apiKey.keyLabel') }}</span>
        <div class="ai-secret-modal__key-row">
          <code class="ai-secret-modal__key">{{ apiKey || '-' }}</code>
          <button
            type="button"
            class="ai-secret-modal__copy"
            :disabled="!apiKey || loading"
            @click="copyKey"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect
                x="7"
                y="7"
                width="9.5"
                height="9.5"
                rx="2"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
              <path
                d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4H5.5A1.5 1.5 0 0 0 4 5.5v6A1.5 1.5 0 0 0 5.5 13H7"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              />
            </svg>
            {{ copied ? $t('ai:apiKey.copied') : $t('ai:apiKey.copyKey') }}
          </button>
        </div>
      </div>
    </div>

    <template #footer>
      <button type="button" class="ai-secret-modal__done" :disabled="loading" @click="close">
        {{ $t('ai:apiKey.saved') }}
      </button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { t } from '@/i18n'

interface Props {
  modelValue: boolean
  apiKey: string
  keyName?: string
  prefix?: string
  last4?: string
  title?: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  keyName: '',
  prefix: '',
  last4: '',
  title: '',
  loading: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  copied: [key: string]
  closed: []
}>()

const copied = ref(false)

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) copied.value = false
  },
)

watch(
  () => props.apiKey,
  () => {
    copied.value = false
  },
)

function handleVisible(value: boolean) {
  if (props.loading && !value) return
  emit('update:modelValue', value)
}

function close() {
  emit('update:modelValue', false)
}

function handleClosed() {
  copied.value = false
  emit('closed')
}

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  let success = false
  try {
    success = document.execCommand('copy')
  } catch {
    success = false
  }
  document.body.removeChild(textarea)
  return success
}

async function copyKey() {
  if (!props.apiKey) return
  let success = false
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(props.apiKey)
      success = true
    } catch {
      success = false
    }
  }
  if (!success) success = fallbackCopy(props.apiKey)
  if (success) {
    copied.value = true
    emit('copied', props.apiKey)
    ElMessage.success(t('ai:apiKey.copied'))
  } else {
    ElMessage.error(t('ai:apiKey.copyFailed'))
  }
}
</script>

<style scoped>
.ai-secret-modal {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ai-secret-modal__alert {
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid rgba(180, 83, 9, 0.24);
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(251, 191, 36, 0.14), rgba(255, 255, 255, 0.7));
  backdrop-filter: blur(12px);
}

.ai-secret-modal__alert-icon {
  flex: none;
  display: inline-flex;
  color: #b45309;
}

.ai-secret-modal__alert-icon svg {
  width: 22px;
  height: 22px;
}

.ai-secret-modal__alert-title {
  margin: 0 0 4px;
  color: #92400e;
  font-size: 13px;
  font-weight: 700;
}

.ai-secret-modal__alert-text {
  margin: 0;
  color: #78350f;
  font-size: 12px;
  line-height: 1.65;
}

.ai-secret-modal__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ai-secret-modal__chip {
  padding: 3px 10px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #475569;
  font-size: 12px;
  font-weight: 500;
}

.ai-secret-modal__chip.is-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.ai-secret-modal__key-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ai-secret-modal__key-label {
  color: #475569;
  font-size: 12px;
  font-weight: 600;
}

.ai-secret-modal__key-row {
  display: flex;
  align-items: stretch;
  gap: 10px;
  padding: 10px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.04);
  box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.06);
}

.ai-secret-modal__key {
  flex: 1;
  min-width: 0;
  padding: 6px 8px;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.65;
  overflow-wrap: anywhere;
  user-select: all;
}

.ai-secret-modal__copy {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  border: 1px solid rgba(37, 99, 235, 0.28);
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(255, 255, 255, 0.86));
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-secret-modal__copy svg {
  width: 15px;
  height: 15px;
}

.ai-secret-modal__copy:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.16);
}

.ai-secret-modal__copy:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.ai-secret-modal__done {
  width: 100%;
  padding: 10px 16px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(37, 99, 235, 0.22);
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-secret-modal__done:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 12px 26px rgba(37, 99, 235, 0.28);
}

.ai-secret-modal__done:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
