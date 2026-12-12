<template>
    <div class="grid grid-cols-[1fr_180px_40px] items-center gap-3 px-4 py-3">
        <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                <Mail :size="15" />
            </div>
            <div class="flex flex-col min-w-0">
                <span class="text-xs font-bold text-main truncate">{{ invitation.email }}</span>
                <span class="text-[11px] text-light truncate">
                    {{ roleLabel(invitation.role?.name) }} · invité par {{ invitation.inviter?.firstname }}
                    {{ invitation.inviter?.lastname }} · {{ dateLabel }}
                </span>
            </div>
        </div>
        <div>
            <TagComponent :color="status.color">{{ status.label }}</TagComponent>
        </div>
        <div class="flex justify-end">
            <button v-if="cancellable" v-can="'workspace_member:add'" type="button" @click="$emit('cancel')" title="Annuler l'invitation"
                class="p-1.5 rounded-xs text-light hover:text-error hover:bg-error-soft cursor-pointer shrink-0">
                <Trash2 :size="14" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Mail, Trash2 } from 'lucide-vue-next';
import TagComponent from '../common/tags/TagComponent.vue';
import type { WorkspaceInvitation } from '../../stores/workspace';
import { roleLabel } from '../../utils/roles';

type TagColor = 'success' | 'error' | 'warning' | 'primary' | 'blue' | 'neutral'

const props = defineProps<{
    invitation: WorkspaceInvitation
}>()

defineEmits<{ cancel: [] }>()

const isExpired = computed(() =>
    props.invitation.status === 'PENDING' && new Date(props.invitation.expires_at) < new Date()
)

const STATUSES: Record<string, { label: string; color: TagColor }> = {
    PENDING: { label: 'En attente', color: 'blue' },
    ACCEPTED: { label: 'Acceptée', color: 'success' },
    DECLINED: { label: 'Refusée', color: 'error' },
    EXPIRED: { label: 'Expirée', color: 'neutral' },
    CANCELLED: { label: 'Annulée', color: 'neutral' },
}

const status = computed(() =>
    STATUSES[isExpired.value ? 'EXPIRED' : props.invitation.status] ?? { label: props.invitation.status, color: 'neutral' }
)

const cancellable = computed(() => props.invitation.status === 'PENDING' && !isExpired.value)

const dateLabel = computed(() => {
    const isPending = props.invitation.status === 'PENDING' && !isExpired.value
    const date = new Date(isPending ? props.invitation.expires_at : props.invitation.created_at)
    const formatted = date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    return isPending ? `expire le ${formatted}` : `envoyée le ${formatted}`
})
</script>
