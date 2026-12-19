<template>
    <div class="grid grid-cols-[1fr_300px_40px] items-center gap-3 px-4 py-2">
        <div class="flex items-center gap-3 min-w-0">
            <div class="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white text-xs font-bold shrink-0">
                {{ initials }}
            </div>
            <div class="flex flex-col min-w-0">
                <span class="text-xs font-bold text-main truncate">
                    {{ account.firstname }} {{ account.lastname }}
                    <span v-if="isCurrentUser" class="text-light font-semibold">(vous)</span>
                </span>
                <span class="text-[11px] text-light truncate">{{ account.email }}</span>
            </div>
        </div>
        <div>
            <TagComponent v-if="isOwner" color="warning">Propriétaire</TagComponent>
            <div v-else-if="roleEditable" class="flex items-center gap-2">
                <TableFilterSelect v-model="draft" :options="roleOptions ?? []" :aria-label="`Rôle de ${account.firstname} ${account.lastname}`" />
                <template v-if="dirty">
                    <button type="button" :disabled="roleSaving" @click="$emit('change-role', draft)"
                        class="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-3 py-2 cursor-pointer hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed">
                        <ThreeDotsBounceIcon v-if="roleSaving" height="1.2em" />
                        <template v-else>Enregistrer</template>
                    </button>
                    <button type="button" :disabled="roleSaving" @click="draft = account.role ?? ''"
                        class="text-xs font-semibold text-muted px-2 py-2 rounded-xs cursor-pointer hover:text-main disabled:opacity-50">Annuler</button>
                </template>
            </div>
            <TagComponent v-else color="primary">{{ roleLabel(account.role) }}</TagComponent>
        </div>
        <div class="flex justify-end">
            <button v-if="removable" v-can="'workspace_member:remove'" type="button" @click="$emit('remove')" title="Retirer du workspace"
                class="p-1.5 rounded-xs text-light hover:text-error hover:bg-error-soft cursor-pointer shrink-0">
                <Trash2 :size="14" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import TableFilterSelect from '../common/tables/TableFilterSelect.vue';
import { Trash2 } from 'lucide-vue-next';
import TagComponent from '../common/tags/TagComponent.vue';
import type { WorkspaceAccount } from '../../services/workspace';
import { roleLabel } from '../../utils/roles';

const props = defineProps<{
    account: WorkspaceAccount
    isOwner?: boolean
    isCurrentUser?: boolean
    removable?: boolean
    roleEditable?: boolean
    roleOptions?: { label: string; value: string }[]
    roleSaving?: boolean
}>()

defineEmits<{ remove: []; 'change-role': [role: string] }>()

// brouillon : le rôle n'est modifié qu'au clic sur « Enregistrer »
const draft = ref(props.account.role ?? '')
watch(() => props.account.role, (role) => { draft.value = role ?? '' })
const dirty = computed(() => draft.value !== (props.account.role ?? ''))

const initials = computed(() =>
    `${props.account.firstname?.charAt(0) ?? ''}${props.account.lastname?.charAt(0) ?? ''}`.toUpperCase() || '?'
)
</script>
