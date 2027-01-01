Exit code: 0
Wall time: 0.8 seconds
Output:
<template>
    <main class="p-5 w-full flex flex-col gap-8 flex-1 min-h-0 overflow-y-auto">
        <div class="flex items-center justify-between">
            <div class="flex flex-col gap-1">
                <h4 class="text-[1rem] font-extrabold text-main flex items-center gap-2">
                    <div
                        class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)]">
                        <LucidIcon name="ServerCog"></LucidIcon>
                    </div> Applications marchandes & Clés API
                </h4>
                <span class="text-light text-xs font-semibold">Gérez les applications connectées à votre espace marchand
                    et configurez vos clés API.</span>
            </div>
            <div class="flex gap-3 items-center">
                <button v-can="'app:create'" type="button" @click="modal.openDynamicModal(AppModale)"
                    class="flex items-center gap-2 bg-primary text-white text-xs font-bold px-3 py-2 rounded-xs cursor-pointer transition-all duration-200 hover:opacity-90 active:scale-98">
                    Nouvelle Application
                    <LucidIcon name="Plus" :size="14"></LucidIcon>
                </button>
                <DateRangePicker v-model="dateRange" />
            </div>
        </div>

        <p v-if="actionError" class="text-xs font-medium text-error bg-error-soft rounded-xs px-3 py-2.5" role="alert">{{ actionError }}</p>

        <!-- Summary Cards -->
        <div class="grid grid-cols-5 gap-5">
            <SummaryCard title="Total applications" :value="summary.total.toString()" icon="ServerCog">
                <div class="w-full h-10 -mx-1">
                    <div class="w-full grid grid-cols-2 gap-2">
                        <div
                            class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                            <span class="font-semibold">Actives</span>
                            <span class="text-black font-bold">{{ summary.active }}</span>
                        </div>
                        <div
                            class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                            <span class="font-semibold">Inactives</span>
                            <span class="text-black font-bold">{{ summary.inactive }}</span>
                        </div>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Sandbox" :value="summary.sandbox.total.toString()" icon="FlaskConical">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Actives</span>
                        <span class="text-black font-bold">{{ summary.sandbox.active }}</span>
                    </div>
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Inactives</span>
                        <span class="text-black font-bold">{{ summary.sandbox.inactive }}</span>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Production" :value="limits ? `${productionUsed} / ${limits.max_production_apps}` : summary.production.toString()" icon="Rocket">
                <div class="w-full h-10 -mx-1">
                    <MiniAreaChart color="#22C55E" :stroke-width="0.7" :data="[1, 1, 2, 2, 3, 3, 1, 2, 3, 5, 3]" />
                </div>
            </SummaryCard>

            <SummaryCard title="Actions requises" :value="summary.actionsRequired.toString()" icon="AlertTriangle">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div
                        class="bg-warning-soft text-warning flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Suspendues</span>
                        <span class="font-bold">{{ summary.suspended }}</span>
                    </div>
                    <div class="bg-error-soft text-error flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Désactivées</span>
                        <span class="font-bold">{{ summary.disabled }}</span>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Clés API actives" :value="summary.apiKeysActive.toString()" icon="KeyRound">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Publiques</span>
                        <span class="text-black font-bold">{{ summary.apiKeysPublic }}</span>
                    </div>
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Secrètes</span>
                        <span class="text-black font-bold">{{ summary.apiKeysSecret }}</span>
                    </div>
                </div>
            </SummaryCard>
        </div>

        <DataTableComponent title="Toutes les applications" search-placeholder="Rechercher une application..."
            :columns="columns" :rows="filteredAppRows" :loading="loading" row-key="id" :page-size="10" rows-clickable
            @row-click="goToDetails">
            <template #filters>
                <TableFilterSelect v-model="filters.environnement" placeholder="Environnement" :options="[
                    { label: 'Production', value: 'PRODUCTION' },
                    { label: 'Sandbox', value: 'SANDBOX' },
                ]" />
                <TableFilterSelect v-model="filters.statut" placeholder="Statut" :options="[
                    { label: 'Validée', value: 'valide' },
                    { label: 'Suspendue', value: 'suspended' },
                    { label: 'Désactivée', value: 'disabled' },
                ]" />
            </template>

            <template #nom="{ row }">
                <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                        :class="avatarGradients[(row.avatarIndex ?? 0) % avatarGradients.length]">
                        {{ initials(row.nom) }}
                    </div>
                    <div class="flex flex-col">
                        <span class="text-main font-bold">{{ row.nom }}</span>
                        <span class="text-light font-semibold text-[10px]">{{ row.code }}</span>
                    </div>
                </div>
            </template>

            <template #creePar="{ value }">
                <span class="text-muted font-semibold">{{ value }}</span>
            </template>

            <template #environnement="{ value }">
                <TagComponent :color="environnementTheme[value as AppRow['environnement']].color">
                    {{ environnementTheme[value as AppRow['environnement']].label }}
                </TagComponent>
            </template>

            <template #statut="{ value }">
                <TagComponent :color="statutTheme[value as AppRow['statut']].color">
                    {{ statutTheme[value as AppRow['statut']].label }}
                </TagComponent>
            </template>

            <template #actions="{ row }">
                <div class="flex items-center justify-center text-primary">
                    <ActionsMenu :items="rowActions(row as AppRow)" />
                    <PulseMultipleIcon width="1rem"></PulseMultipleIcon>
                </div>
            </template>
        </DataTableComponent>

    </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import DateRangePicker from '../../components/common/forms/DateRangePicker.vue';
import { EMPTY_RANGE, inRange, type DateRange } from '../../utils/dateRange';
import SummaryCard from '../../components/common/cards/SummaryCard.vue';
import MiniAreaChart from '../../components/common/charts/MiniAreaChart.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import ActionsMenu, { type ActionMenuItem } from '../../components/common/menu/ActionsMenu.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';
import { avatarGradients, initials, statutTheme, environnementTheme, type AppRow } from '../../data/merchantApps';
import PulseMultipleIcon from '@iconify-vue/svg-spinners/pulse-multiple';
import useModalManager from '../../stores/useModalManager.ts';
import AppModale from '../../components/common/modals/app marchandes/AppModale.vue';
import AppDeleteModal from '../../components/common/modals/app marchandes/AppDeleteModal.vue';
import { useAppStore } from '../../stores/app-merchant.ts';
import { useWorkspaceLimits } from '../../composables/useWorkspaceLimits';
import { storeToRefs } from 'pinia';
import useAuthStore from '../../stores/auth.ts';
const router = useRouter()
const modal = useModalManager()
const appStore = useAppStore()
const authStore = useAuthStore()
const { appList, summary, loading } = storeToRefs(appStore)
const { limits, productionUsed, reloadLimits } = useWorkspaceLimits()


const columns: TableColumn[] = [
    { key: 'nom', label: 'Application' },
    { key: 'creePar', label: 'Créée par' },
    { key: 'environnement', label: 'Environnement' },
    { key: 'statut', label: 'Statut' },
    { key: 'clesApi', label: 'Clés API' },
    { key: 'actions', label: '' },
]

const filters = reactive({ environnement: '', statut: '' })
const dateRange = ref<DateRange>({ ...EMPTY_RANGE })

const filteredAppRows = computed(() => appList.value.filter(row => {
    if (filters.environnement && row.environnement !== filters.environnement) return false
    if (filters.statut && row.statut !== filters.statut) return false
    if (!inRange(row.creeLeIso, dateRange.value)) return false
    return true
}))

function goToDetails(row: Record<string, any>) {
    router.push({ name: 'app-details', params: { id: row.id } })
}

const DENIED = "Vous n'êtes pas autorisé à effectuer cette opération"
const actionError = ref('')

async function toggleSuspension(row: AppRow) {
    actionError.value = ''
    try {
        if (row.statut === 'suspended') await appStore.activateApp(String(row.id))
        else await appStore.suspendApp(String(row.id))
    } catch (err: any) {
        actionError.value = err?.message || "L'opération a échoué"
    }
}

/** La suppression passe par le processus complet (motif, nom de l'application, code reçu par e-mail). */
function askDelete(row: AppRow) {
    modal.openFormModal(AppDeleteModal, {
        appId: String(row.id),
        appName: row.nom,
        onDeleted: () => {
            if (authStore.workspace?.id) appStore.fetchApp(authStore.workspace.id)
            reloadLimits()
        },
    })
}

function rowActions(row: AppRow): ActionMenuItem[] {
    const disabled = row.statut === 'disabled'
    return [
        {
            label: 'Copier le code',
            icon: 'Copy',
            onSelect: () => { navigator.clipboard?.writeText(row.code) },
        },
        {
            label: row.statut === 'suspended' ? "Réactiver l'application" : "Suspendre l'application",
            icon: row.statut === 'suspended' ? 'Play' : 'PauseCircle',
            disabled: disabled || !authStore.can('app:update'),
            disabledReason: disabled ? 'Application désactivée' : DENIED,
            onSelect: () => toggleSuspension(row),
        },
        {
            label: "Supprimer l'application",
            icon: 'Trash2',
            danger: true,
            disabled: disabled || !authStore.can('app:delete'),
            disabledReason: disabled ? 'Application déjà supprimée' : DENIED,
            onSelect: () => askDelete(row),
        },
    ]
}

watch(
    () => authStore.workspace?.id,
    async (workspaceId) => {
        await appStore.fetchApp(workspaceId);
    },
    { immediate: true },
)


</script>
