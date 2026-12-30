<!-- 通用资源授权抽屉（支持选 用户/角色/部门(含下级)/项目 + 有效期 + 权限集合）。 -->
<template>
  <el-drawer
    v-model="visible"
    :size="drawerSize"
    :close-on-click-modal="!saving && !loading"
    class="ai-grant-drawer"
  >
    <template #header>
      <div class="ai-grant__header">
        <h3 class="ai-grant__title">{{ title || $t('ai:grant.title') }}</h3>
        <p class="ai-grant__subtitle">{{ $t('ai:grant.subtitle') }}</p>
        <p v-if="resourceName" class="ai-grant__resource">
          <span class="ai-grant__resource-name">{{ resourceName }}</span>
          <span v-if="resourceCode" class="ai-grant__resource-code">{{ resourceCode }}</span>
        </p>
      </div>
    </template>

    <div class="ai-grant">
      <section class="ai-grant__form-card">
        <header class="ai-grant__form-head">
          <span class="ai-grant__form-title">{{ $t('ai:grant.add') }}</span>
          <span v-if="pending.length > 0" class="ai-grant__pending-count">
            {{ pending.length }}
          </span>
        </header>

        <div class="ai-grant__field">
          <span class="ai-grant__field-label">{{ $t('ai:grant.principalType') }}</span>
          <div class="ai-grant__segmented" role="radiogroup" :aria-label="$t('ai:grant.principalType')">
            <button
              v-for="type in allowedPrincipalTypes"
              :key="type"
              type="button"
              role="radio"
              :aria-checked="draft.principalType === type"
              class="ai-grant__segment"
              :class="{ 'is-active': draft.principalType === type }"
              @click="draft.principalType = type"
            >
              {{ principalTypeLabel(type) }}
            </button>
          </div>
        </div>

        <div class="ai-grant__field">
          <label class="ai-grant__field-label" :for="principalInputId">
            {{ $t('ai:grant.principal') }}
          </label>
          <input
            :id="principalInputId"
            v-model.trim="draft.principalId"
            class="ai-grant__input"
            type="number"
            min="1"
            step="1"
            :placeholder="$t('ai:grant.principalPlaceholder', { type: principalTypeLabel(draft.principalType) })"
          />
        </div>

        <div class="ai-grant__field">
          <span class="ai-grant__field-label">{{ $t('ai:grant.permission') }}</span>
          <div class="ai-grant__permissions">
            <button
              v-for="permission in permissions"
              :key="permission"
              type="button"
              class="ai-grant__permission-chip"
              :class="{ 'is-active': draft.permissions.includes(permission) }"
              :aria-pressed="draft.permissions.includes(permission)"
              @click="togglePermission(permission)"
            >
              {{ permissionLabel(permission) }}
            </button>
          </div>
        </div>

        <label v-if="draft.principalType === 'dept'" class="ai-grant__switch-row">
          <input v-model="draft.includeChildren" type="checkbox" />
          <span class="ai-grant__switch-track" aria-hidden="true">
            <span class="ai-grant__switch-thumb" />
          </span>
          <span class="ai-grant__switch-text">
            <span class="ai-grant__switch-title">{{ $t('ai:grant.includeChildren') }}</span>
            <span class="ai-grant__switch-hint">{{ $t('ai:grant.includeChildrenHint') }}</span>
          </span>
        </label>

        <div class="ai-grant__field">
          <label class="ai-grant__field-label" :for="expireInputId">{{ $t('ai:grant.expireTime') }}</label>
          <input
            :id="expireInputId"
            v-model="draft.expireTime"
            class="ai-grant__input"
            type="datetime-local"
            :placeholder="$t('ai:grant.expirePlaceholder')"
          />
        </div>

        <p v-if="formError" class="ai-grant__error" role="alert">{{ formError }}</p>

        <button type="button" class="ai-grant__add-btn" @click="addDraft">
          <span aria-hidden="true">+</span>
          {{ $t('ai:grant.add') }}
        </button>
      </section>

      <section class="ai-grant__list-section">
        <header class="ai-grant__list-head">
          <span class="ai-grant__form-title">{{ $t('ai:grant.title') }}</span>
          <span class="ai-grant__count">{{ totalCount }}</span>
        </header>

        <div v-if="loading" class="ai-grant__empty">{{ $t('ai:common.loading') }}...</div>
        <div v-else-if="totalCount === 0" class="ai-grant__empty">{{ $t('ai:grant.empty') }}</div>
        <ul v-else class="ai-grant__list">
          <li v-for="grant in keptGrants" :key="`existing-${grant.grantId}`" class="ai-grant__item">
            <div class="ai-grant__item-main">
              <span class="ai-grant__item-type">{{ principalTypeLabel(inferPrincipalType(grant)) }}</span>
              <span class="ai-grant__item-name">{{ describeGrantPrincipal(grant) }}</span>
              <span class="ai-grant__item-permission">{{ permissionLabel(grant.permission) }}</span>
              <span class="ai-grant__item-sub">
                {{ grant.includeChildren ? $t('ai:grant.includeChildren') : '' }}
                {{ grant.expireTime ? formatExpire(grant.expireTime) : $t('ai:grant.permanent') }}
              </span>
            </div>
            <button
              type="button"
              class="ai-grant__remove"
              :title="$t('ai:grant.remove')"
              @click="removeExisting(grant)"
            >
              {{ $t('ai:common.remove') }}
            </button>
          </li>
          <li v-for="(item, index) in pending" :key="`pending-${index}`" class="ai-grant__item is-pending">
            <div class="ai-grant__item-main">
              <span class="ai-grant__item-type">{{ principalTypeLabel(item.principalType) }}</span>
              <span class="ai-grant__item-name">#{{ item.principalId }}</span>
              <span class="ai-grant__item-permission">{{ permissionLabel(item.permission) }}</span>
              <span class="ai-grant__item-sub">
                {{ item.includeChildren ? $t('ai:grant.includeChildren') : '' }}
                {{ item.expireTime ? formatExpire(item.expireTime) : $t('ai:grant.permanent') }}
              </span>
            </div>
            <button
              type="button"
              class="ai-grant__remove"
              :title="$t('ai:grant.remove')"
              @click="removePending(index)"
            >
              {{ $t('ai:common.remove') }}
            </button>
          </li>
        </ul>
      </section>
    </div>

    <template #footer>
      <div class="ai-grant__footer">
        <button type="button" class="ai-grant__btn is-ghost" :disabled="saving" @click="visible = false">
          {{ $t('ai:grant.cancel') }}
        </button>
        <button
          type="button"
          class="ai-grant__btn is-primary"
          :disabled="saving || loading || resourceId === null"
          @click="handleSave"
        >
          <span v-if="saving" class="ai-grant__spinner" aria-hidden="true" />
          {{ $t('ai:grant.save') }}
        </button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { t } from '@/i18n'
import type {
  AiGrantPermission,
  AiPrincipalType,
} from '@/types/api/ai/common.types'
import type {
  AiResourceGrant,
  AiResourceGrantForm,
  AiResourceGrantSubmitPayload,
} from '@/types/api/ai/access.types'

interface Props {
  modelValue: boolean
  resourceId?: number | null
  resourceCode?: string
  resourceName?: string
  title?: string
  grants?: AiResourceGrant[]
  permissions?: AiGrantPermission[]
  allowedPrincipalTypes?: AiPrincipalType[]
  loading?: boolean
  saving?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  resourceId: null,
  resourceCode: '',
  resourceName: '',
  title: '',
  grants: () => [],
  permissions: () => ['view', 'use', 'edit', 'maintain', 'manage'],
  allowedPrincipalTypes: () => ['user', 'role', 'dept', 'project'],
  loading: false,
  saving: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  save: [payload: AiResourceGrantSubmitPayload]
}>()

const drawerSize = 'min(620px, 92vw)'
const principalInputId = `ai-grant-principal-${Math.random().toString(36).slice(2, 9)}`
const expireInputId = `ai-grant-expire-${Math.random().toString(36).slice(2, 9)}`

const draft = reactive({
  principalType: 'user' as AiPrincipalType,
  principalId: '',
  permissions: [] as AiGrantPermission[],
  includeChildren: true,
  expireTime: '',
})
const pending = ref<AiResourceGrantForm[]>([])
const removedIds = ref<number[]>([])
const formError = ref('')

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => {
    if (props.saving && !value) return
    emit('update:modelValue', value)
  },
})

const keptGrants = computed(() =>
  (props.grants || []).filter(
    (grant) => grant.grantId === undefined || !removedIds.value.includes(grant.grantId),
  ),
)

const totalCount = computed(() => keptGrants.value.length + pending.value.length)

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    pending.value = []
    removedIds.value = []
    formError.value = ''
    draft.permissions = []
    draft.principalId = ''
    draft.includeChildren = true
    draft.expireTime = ''
    if (!props.allowedPrincipalTypes.includes(draft.principalType)) {
      draft.principalType = props.allowedPrincipalTypes[0] || 'user'
    }
  },
)

function principalTypeLabel(type: AiPrincipalType | string): string {
  if (type === 'user') return t('ai:grant.user')
  if (type === 'role') return t('ai:grant.role')
  if (type === 'dept') return t('ai:grant.dept')
  if (type === 'project') return t('ai:grant.project')
  return type
}

function permissionLabel(permission: AiGrantPermission | string): string {
  const supported = ['view', 'use', 'edit', 'maintain', 'download', 'publish', 'delete', 'manage']
  if (supported.includes(permission)) {
    return t(`ai:grant.permissionMap.${permission}`)
  }
  return permission
}

function inferPrincipalType(grant: AiResourceGrant): AiPrincipalType {
  if (grant.userId) return 'user'
  if (grant.roleId) return 'role'
  if (grant.deptId) return 'dept'
  return 'project'
}

function describeGrantPrincipal(grant: AiResourceGrant): string {
  if (grant.userId) return grant.userName ? `${grant.userName} (#${grant.userId})` : `#${grant.userId}`
  if (grant.roleId) return grant.roleName ? `${grant.roleName} (#${grant.roleId})` : `#${grant.roleId}`
  if (grant.deptId) return grant.deptName ? `${grant.deptName} (#${grant.deptId})` : `#${grant.deptId}`
  if (grant.projectId) {
    return grant.projectName ? `${grant.projectName} (#${grant.projectId})` : `#${grant.projectId}`
  }
  return '-'
}

function formatExpire(value: string): string {
  return value.replace('T', ' ').slice(0, 16)
}

function togglePermission(permission: AiGrantPermission) {
  const index = draft.permissions.indexOf(permission)
  if (index >= 0) draft.permissions.splice(index, 1)
  else draft.permissions.push(permission)
  if (formError.value) formError.value = ''
}

function resetDraft() {
  draft.principalId = ''
  draft.permissions = []
  draft.expireTime = ''
  draft.includeChildren = true
}

function addDraft() {
  const rawId = String(draft.principalId || '').trim()
  const principalId = Number(rawId)
  if (!rawId) {
    formError.value = t('ai:grant.principalRequired')
    return
  }
  if (!Number.isInteger(principalId) || principalId <= 0) {
    formError.value = t('ai:grant.principalInvalid')
    return
  }
  if (draft.permissions.length === 0) {
    formError.value = t('ai:grant.permissionRequired')
    return
  }
  for (const permission of draft.permissions) {
    pending.value.push({
      resourceId: props.resourceId ?? undefined,
      principalType: draft.principalType,
      principalId,
      permission,
      includeChildren: draft.principalType === 'dept' ? draft.includeChildren : false,
      expireTime: draft.expireTime ? new Date(draft.expireTime).toISOString() : null,
    })
  }
  formError.value = ''
  resetDraft()
}

function removeExisting(grant: AiResourceGrant) {
  if (grant.grantId !== undefined && !removedIds.value.includes(grant.grantId)) {
    removedIds.value.push(grant.grantId)
  }
}

function removePending(index: number) {
  pending.value.splice(index, 1)
}

function existingToForm(grant: AiResourceGrant): AiResourceGrantForm {
  const principalType = inferPrincipalType(grant)
  const principalId =
    principalType === 'user'
      ? grant.userId
      : principalType === 'role'
        ? grant.roleId
        : principalType === 'dept'
          ? grant.deptId
          : grant.projectId
  return {
    grantId: grant.grantId,
    resourceId: grant.resourceId ?? props.resourceId ?? undefined,
    permission: grant.permission,
    principalType,
    principalId: principalId ?? null,
    includeChildren: principalType === 'dept' ? Boolean(grant.includeChildren) : false,
    expireTime: grant.expireTime || null,
  }
}

function handleSave() {
  if (props.resourceId === null) return
  if (formError.value) return
  const payload: AiResourceGrantSubmitPayload = {
    resourceId: props.resourceId,
    grants: [...keptGrants.value.map(existingToForm), ...pending.value],
    removedGrantIds: [...removedIds.value],
  }
  emit('save', payload)
}

function notifySaved() {
  ElMessage.success(t('ai:grant.saved'))
}

defineExpose({ notifySaved })
</script>

<style scoped>
.ai-grant {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 100%;
}

.ai-grant__header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ai-grant__title {
  margin: 0;
  color: #0f172a;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.ai-grant__subtitle {
  margin: 0;
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
}

.ai-grant__resource {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 6px 0 0;
}

.ai-grant__resource-name {
  color: #1d4ed8;
  font-size: 13px;
  font-weight: 600;
}

.ai-grant__resource-code {
  padding: 1px 8px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.05);
  color: #64748b;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}

.ai-grant__form-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 16px;
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.86), rgba(255, 255, 255, 0.58));
  box-shadow:
    0 10px 28px rgba(15, 23, 42, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(18px) saturate(140%);
}

.ai-grant__form-head,
.ai-grant__list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ai-grant__form-title {
  color: #0f172a;
  font-size: 13px;
  font-weight: 700;
}

.ai-grant__pending-count,
.ai-grant__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 700;
}

.ai-grant__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ai-grant__field-label {
  color: #475569;
  font-size: 12px;
  font-weight: 600;
}

.ai-grant__segmented {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(15, 23, 42, 0.045);
}

.ai-grant__segment {
  flex: 1;
  min-width: 68px;
  padding: 6px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.18s ease,
    color 0.18s ease,
    box-shadow 0.18s ease;
}

.ai-grant__segment.is-active {
  background: rgba(255, 255, 255, 0.95);
  color: #1d4ed8;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.08);
}

.ai-grant__input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 12px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 10px;
  outline: none;
  background: rgba(255, 255, 255, 0.82);
  color: #0f172a;
  font-size: 13px;
  transition:
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-grant__input:focus {
  border-color: rgba(37, 99, 235, 0.55);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}

.ai-grant__permissions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ai-grant__permission-chip {
  padding: 4px 12px;
  border: 1px solid rgba(148, 163, 184, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.68);
  color: #475569;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background 0.16s ease,
    color 0.16s ease;
}

.ai-grant__permission-chip.is-active {
  border-color: rgba(37, 99, 235, 0.4);
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  font-weight: 600;
}

.ai-grant__switch-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  cursor: pointer;
}

.ai-grant__switch-row input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.ai-grant__switch-track {
  flex: none;
  position: relative;
  width: 34px;
  height: 20px;
  margin-top: 2px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.4);
  transition: background 0.18s ease;
}

.ai-grant__switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.2);
  transition: transform 0.18s ease;
}

.ai-grant__switch-row input:checked + .ai-grant__switch-track {
  background: #2563eb;
}

.ai-grant__switch-row input:checked + .ai-grant__switch-track .ai-grant__switch-thumb {
  transform: translateX(14px);
}

.ai-grant__switch-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ai-grant__switch-title {
  color: #334155;
  font-size: 12px;
  font-weight: 600;
}

.ai-grant__switch-hint {
  color: #64748b;
  font-size: 11px;
  line-height: 1.5;
}

.ai-grant__error {
  margin: 0;
  padding: 7px 10px;
  border-radius: 8px;
  background: rgba(220, 38, 38, 0.08);
  color: #b91c1c;
  font-size: 12px;
}

.ai-grant__add-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px dashed rgba(37, 99, 235, 0.4);
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.05);
  color: #1d4ed8;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.16s ease,
    border-color 0.16s ease;
}

.ai-grant__add-btn:hover {
  border-color: rgba(37, 99, 235, 0.65);
  background: rgba(37, 99, 235, 0.09);
}

.ai-grant__list-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ai-grant__empty {
  padding: 22px 14px;
  border: 1px dashed rgba(148, 163, 184, 0.35);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.45);
  color: #94a3b8;
  font-size: 12px;
  text-align: center;
}

.ai-grant__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ai-grant__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.68);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.ai-grant__item.is-pending {
  border-color: rgba(37, 99, 235, 0.22);
  background: rgba(239, 246, 255, 0.72);
}

.ai-grant__item-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  min-width: 0;
}

.ai-grant__item-type {
  padding: 1px 7px;
  border-radius: 6px;
  background: rgba(15, 118, 110, 0.1);
  color: #0f766e;
  font-size: 11px;
  font-weight: 600;
}

.ai-grant__item-name {
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
}

.ai-grant__item-permission {
  padding: 1px 7px;
  border-radius: 6px;
  background: rgba(37, 99, 235, 0.1);
  color: #1d4ed8;
  font-size: 11px;
  font-weight: 600;
}

.ai-grant__item-sub {
  display: inline-flex;
  gap: 6px;
  color: #94a3b8;
  font-size: 11px;
}

.ai-grant__remove {
  flex: none;
  padding: 4px 10px;
  border: 0;
  border-radius: 8px;
  background: rgba(185, 28, 28, 0.08);
  color: #b91c1c;
  font-size: 12px;
  cursor: pointer;
}

.ai-grant__remove:hover {
  background: rgba(185, 28, 28, 0.14);
}

.ai-grant__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.ai-grant__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 104px;
  padding: 9px 18px;
  border-radius: 11px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.ai-grant__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.ai-grant__btn.is-ghost {
  border: 1px solid rgba(148, 163, 184, 0.32);
  background: rgba(255, 255, 255, 0.8);
  color: #475569;
}

.ai-grant__btn.is-primary {
  border: 0;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.22);
}

.ai-grant__btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.ai-grant__spinner {
  width: 13px;
  height: 13px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: ai-grant-spin 0.8s linear infinite;
}

@keyframes ai-grant-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
