<template>
    <div class="flex items-center gap-3 py-3">
        <div class="w-9 h-9 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold shrink-0">
            {{ initials }}
        </div>
        <div class="flex flex-col min-w-0 flex-1">
            <span class="text-xs font-bold text-main truncate">
                {{ account.firstname }} {{ account.lastname }}
                <span v-if="isCurrentUser" class="text-light font-semibold">(vous)</span>
            </span>
            <span class="text-[11px] text-light truncate">{{ account.email }}</span>
        </div>
        <TagComponent v-if="isOwner" color="warning">Propriétaire</TagComponent>
        <TagComponent v-else color="primary">{{ roleLabel(account.role) }}</TagComponent>
        <button v-if="removable" type="button" @click="$emit('remove')" title="Retirer du workspace"
            class="p-1.5 rounded-xs text-light hover:text-error hover:bg-error-soft cursor-pointer shrink-0">
            <UserMinus :size="14" />
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { UserMinus } from 'lucide-vue-next';
import TagComponent from '../common/tags/TagComponent.vue';
import type { WorkspaceAccount } from '../../services/workspace';
import { roleLabel } from '../../utils/roles';

const props = defineProps<{
    account: WorkspaceAccount
    isOwner?: boolean
    isCurrentUser?: boolean
    removable?: boolean
}>()

defineEmits<{ remove: [] }>()

const initials = computed(() =>
    `${props.account.firstname?.charAt(0) ?? ''}${props.account.lastname?.charAt(0) ?? ''}`.toUpperCase() || '?'
)
</script>
