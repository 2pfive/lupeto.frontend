<template>
    <div ref="root" class="relative w-full">
        <button type="button" @click="toggle" aria-haspopup="listbox" :aria-expanded="isOpen" aria-label="Changer de workspace"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm border border-white/15 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer text-left">
            <span class="w-8 h-8 shrink-0 rounded-xs bg-gradient-brand text-white font-bold text-xs flex items-center justify-center">
                {{ initial(current?.name) }}
            </span>
            <span class="flex-1 min-w-0 flex flex-col leading-tight">
                <span class="text-xs font-semibold text-white truncate">{{ current?.name ?? 'Workspace' }}</span>
                <span class="text-[11px] text-light truncate">{{ current ? roleOf(current) : '' }}</span>
            </span>
            <ChevronsUpDown :size="14" class="text-light shrink-0" />
        </button>

        <Transition name="pop">
            <div v-if="isOpen" role="listbox" aria-label="Vos workspaces"
                class="absolute left-0 right-0 top-full mt-2 z-30 bg-white text-main border border-default rounded-sm shadow-popup overflow-hidden">
                <p v-if="error" class="px-3 py-2 text-[11px] font-medium text-error bg-error-soft">{{ error }}</p>

                <ul class="max-h-64 overflow-y-auto p-1.5">
                    <li v-if="loading" class="px-3 py-3 text-xs text-light">Chargement…</li>
                    <li v-for="item in auth.workspaces" :key="item.id">
                        <button type="button" role="option" :aria-selected="item.id === current?.id"
                            :disabled="switching || item.status !== 'ACTIVE'" @click="select(item.id)"
                            class="w-full flex items-center gap-3 px-2.5 py-2 rounded-xs text-left transition-colors hover:bg-[var(--color-surface-hover)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                            <span class="w-8 h-8 shrink-0 rounded-xs bg-[var(--color-primary-soft)] text-primary font-bold text-xs flex items-center justify-center">
                                {{ initial(item.name) }}
                            </span>
                            <span class="flex-1 min-w-0 flex flex-col leading-tight">
                                <span class="text-xs font-semibold text-main truncate">{{ item.name }}</span>
                                <span class="text-[11px] text-muted truncate">
                                    {{ roleOf(item) }}<template v-if="item.membership === 'member'"> · {{ item.owner_name }}</template>
                                    <template v-if="item.status !== 'ACTIVE'"> · Suspendu</template>
                                </span>
                            </span>
                            <Check v-if="item.id === current?.id" :size="14" class="text-primary shrink-0" />
                        </button>
                    </li>
                </ul>

                <div class="border-t border-default p-1.5">
                    <button type="button" :disabled="!canCreate" @click="createNew"
                        :title="canCreate ? undefined : `Limite de ${MAX_OWNED} workspaces atteinte`"
                        class="w-full flex items-center gap-2 px-2.5 py-2 rounded-xs text-xs font-semibold text-primary hover:bg-[var(--color-surface-hover)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <Plus :size="14" /> Créer un workspace
                    </button>
                </div>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Check, ChevronsUpDown, Plus } from 'lucide-vue-next';
import useAuthStore, { type WorkspaceSummary } from '../../stores/auth';
import { roleLabel } from '../../utils/roles';

/** Même limite que l'auth-service. */
const MAX_OWNED = 5

const router = useRouter()
const auth = useAuthStore()

const root = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const loading = ref(false)
const switching = ref(false)
const error = ref('')

const current = computed(() => auth.workspaces.find((w) => w.id === auth.workspace?.id) ?? null)
const canCreate = computed(() => auth.workspaces.filter((w) => w.membership === 'owner').length < MAX_OWNED)

const initial = (name?: string) => (name?.trim().charAt(0) || '?').toUpperCase()
const roleOf = (workspace: WorkspaceSummary) => workspace.membership === 'owner' ? 'Propriétaire' : roleLabel(workspace.role)

async function toggle() {
    isOpen.value = !isOpen.value
    if (!isOpen.value) return
    error.value = ''
    loading.value = !auth.workspaces.length
    await auth.loadWorkspaces().catch(() => { error.value = 'Impossible de charger vos workspaces' })
    loading.value = false
}

async function select(id: string) {
    if (id === current.value?.id) { isOpen.value = false; return }
    switching.value = true
    error.value = ''
    try {
        await auth.switchWorkspace(id)
    } catch (err: any) {
        error.value = err?.message || 'Impossible de changer de workspace'
        switching.value = false
    }
}

function createNew() {
    isOpen.value = false
    router.push({ name: 'workspace-config', query: { new: '1' } })
}

const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && !root.value?.contains(event.target as Node)) isOpen.value = false
}
const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') isOpen.value = false
}

onMounted(() => {
    auth.loadWorkspaces().catch(() => undefined)
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.pop-enter-active,
.pop-leave-active {
    transition: opacity 0.15s ease, transform 0.15s ease;
}

.pop-enter-from,
.pop-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
