<!-- 凭证只写不回显组件（显示 hint 掩码，编辑时仅可覆盖录入）。 -->
<template>
  <div class="ai-secret-input" :class="{ 'is-configured': configured, 'is-disabled': disabled }">
    <div class="ai-secret-input__header">
      <label class="ai-secret-input__label" :for="inputId">{{ label || $t('ai:secret.title') }}</label>
      <span class="ai-secret-input__status" :class="{ 'is-set': configured }">
        <span class="ai-secret-input__status-dot" aria-hidden="true" />
        {{ configured ? $t('ai:secret.configured') : $t('ai:secret.notConfigured') }}
      </span>
    </div>

    <div v-if="configured" class="ai-secret-input__hint-row">
      <span class="ai-secret-input__hint-label">{{ $t('ai:secret.hint') }}</span>
      <code class="ai-secret-input__hint">{{ displayHint }}</code>
    </div>

    <div class="ai-secret-input__field">
      <input
        :id="inputId"
        class="ai-secret-input__control"
        :type="revealed ? 'text' : 'password'"
        :value="modelValue"
        :placeholder="placeholder || $t('ai:secret.placeholder')"
        :disabled="disabled"
        autocomplete="new-password"
        spellcheck="false"
        @input="onInput"
      />
      <button
        type="button"
        class="ai-secret-input__toggle"
        :aria-label="revealed ? $t('ai:secret.hide') : $t('ai:secret.show')"
        :title="revealed ? $t('ai:secret.hide') : $t('ai:secret.show')"
        :disabled="disabled"
        @click="revealed = !revealed"
      >
        <svg v-if="revealed" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M2.5 10s2.7-4.4 7.5-4.4S17.5 10 17.5 10s-2.7 4.4-7.5 4.4S2.5 10 2.5 10Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <circle cx="10" cy="10" r="2.1" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path d="m3.5 16.5 13-13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M2.5 10s2.7-4.4 7.5-4.4S17.5 10 17.5 10s-2.7 4.4-7.5 4.4S2.5 10 2.5 10Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <circle cx="10" cy="10" r="2.1" fill="none" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </button>
    </div>

    <div class="ai-secret-input__footer">
      <span class="ai-secret-input__tip">{{ $t('ai:secret.keepHint') }}</span>
      <button
        v-if="configured && allowClear && !disabled"
        type="button"
        class="ai-secret-input__clear"
        @click="handleClear"
      >
        {{ $t('ai:secret.clear') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

interface Props {
  modelValue?: string
  hasSecret?: boolean
  hint?: string | null
  label?: string
  placeholder?: string
  disabled?: boolean
  allowClear?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  hasSecret: false,
  hint: '',
  label: '',
  placeholder: '',
  disabled: false,
  allowClear: true,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  clear: []
}>()

const inputId = `ai-secret-${Math.random().toString(36).slice(2, 10)}`
const revealed = ref(false)

const configured = computed(() => Boolean(props.hasSecret))
const displayHint = computed(() => props.hint || '••••••••••••')

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
}

function handleClear() {
  emit('update:modelValue', '')
  emit('clear')
  revealed.value = false
}
</script>

<style scoped>
.ai-secret-input {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 14px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.86), rgba(255, 255, 255, 0.62));
  box-shadow:
    0 8px 24px rgba(15, 23, 42, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(16px) saturate(140%);
}

.ai-secret-input.is-disabled {
  opacity: 0.68;
}

.ai-secret-input__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ai-secret-input__label {
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
}

.ai-secret-input__status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #64748b;
  font-size: 12px;
}

.ai-secret-input__status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #94a3b8;
}

.ai-secret-input__status.is-set {
  color: #0f766e;
}

.ai-secret-input__status.is-set .ai-secret-input__status-dot {
  background: #0d9488;
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.16);
}

.ai-secret-input__hint-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.ai-secret-input__hint-label {
  color: #64748b;
}

.ai-secret-input__hint {
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.05);
  color: #334155;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  letter-spacing: 0.04em;
}

.ai-secret-input__field {
  display: flex;
  align-items: center;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.8);
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-secret-input__field:focus-within {
  border-color: rgba(37, 99, 235, 0.55);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.ai-secret-input__control {
  flex: 1;
  min-width: 0;
  padding: 9px 12px;
  border: 0;
  outline: none;
  background: transparent;
  color: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
}

.ai-secret-input__control::placeholder {
  color: #94a3b8;
  font-family: inherit;
}

.ai-secret-input__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 34px;
  border: 0;
  background: transparent;
  color: #64748b;
  cursor: pointer;
}

.ai-secret-input__toggle svg {
  width: 17px;
  height: 17px;
}

.ai-secret-input__toggle:hover:not(:disabled) {
  color: #1d4ed8;
}

.ai-secret-input__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.ai-secret-input__tip {
  color: #64748b;
  font-size: 12px;
  line-height: 1.5;
}

.ai-secret-input__clear {
  flex: none;
  padding: 2px 8px;
  border: 0;
  border-radius: 6px;
  background: rgba(185, 28, 28, 0.08);
  color: #b91c1c;
  font-size: 12px;
  cursor: pointer;
}

.ai-secret-input__clear:hover {
  background: rgba(185, 28, 28, 0.14);
}
</style>
