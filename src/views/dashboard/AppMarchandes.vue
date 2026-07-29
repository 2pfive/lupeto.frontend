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
                <ButtonOutline>
                    Nouvelle Application
                    <LucidIcon name="Plus" :size="14"></LucidIcon>
                </ButtonOutline>
                <div
                    class="p-2 cursor-pointer flex text-xs justify-center gap-3 font-semibold items-center bg-white rounded-xs border border-[var(--color-border)]">
                    <span>12 juin 2026 - 21 juillet-2026</span>
                    <LucidIcon name="Calendar" class="text-light" :size="14"></LucidIcon>
                </div>
            </div>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-5 gap-5">
            <SummaryCard title="Total applications" value="8" icon="ServerCog">
                <div class="w-full h-10 -mx-1">
                    <div class="w-full grid grid-cols-2 gap-2">
                        <div
                            class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                            <span class="font-semibold">Actives</span>
                            <span class="text-black font-bold">6</span>
                        </div>
                        <div
                            class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                            <span class="font-semibold">Inactives</span>
                            <span class="text-black font-bold">2</span>
                        </div>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Sandbox" value="3" icon="FlaskConical">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Actives</span>
                        <span class="text-black font-bold">2</span>
                    </div>
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Inactives</span>
                        <span class="text-black font-bold">1</span>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Production" value="5" icon="Rocket">
                <div class="w-full h-10 -mx-1">
                    <MiniAreaChart color="#22C55E" :data="[1, 1, 2, 2, 3, 3, 4, 4, 5, 5]" />
                </div>
            </SummaryCard>

            <SummaryCard title="Actions requises" value="2" icon="AlertTriangle">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div
                        class="bg-warning-soft text-warning flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Suspendues</span>
                        <span class="font-bold">1</span>
                    </div>
                    <div class="bg-error-soft text-error flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Désactivées</span>
                        <span class="font-bold">1</span>
                    </div>
                </div>
            </SummaryCard>

            <SummaryCard title="Clés API actives" value="14" icon="KeyRound">
                <div class="w-full grid grid-cols-2 gap-2">
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Publiques</span>
                        <span class="text-black font-bold">8</span>
                    </div>
                    <div class="bg-gray-100 text-main flex flex-col justify-center items-center rounded-xs p-2 py-1">
                        <span class="font-semibold">Secrètes</span>
                        <span class="text-black font-bold">6</span>
                    </div>
                </div>
            </SummaryCard>
        </div>

        <DataTableComponent title="Toutes les applications" search-placeholder="Rechercher une application..."
            :columns="columns" :rows="filteredAppRows" row-key="id" :page-size="10">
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
                        :class="avatarGradients[row.id % avatarGradients.length]">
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
                <TagComponent :color="value === 'PRODUCTION' ? 'primary' : 'blue'">
                    {{ value === 'PRODUCTION' ? 'Production' : 'Sandbox' }}
                </TagComponent>
            </template>

            <template #statut="{ value }">
                <TagComponent :color="statutTheme[value as AppRow['statut']].color">
                    {{ statutTheme[value as AppRow['statut']].label }}
                </TagComponent>
            </template>

            <template #actions>
                <button type="button" class="text-light hover:text-main cursor-pointer p-1">
                    <LucidIcon name="MoreVertical" :size="16"></LucidIcon>
                </button>
            </template>
        </DataTableComponent>

    </main>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import SummaryCard from '../../components/common/cards/SummaryCard.vue';
import MiniAreaChart from '../../components/common/charts/MiniAreaChart.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';

const columns: TableColumn[] = [
    { key: 'nom', label: 'Application' },
    { key: 'creePar', label: 'Créée par' },
    { key: 'environnement', label: 'Environnement' },
    { key: 'statut', label: 'Statut' },
    { key: 'clesApi', label: 'Clés API' },
    { key: 'actions', label: '' },
]

interface AppRow {
    id: number
    nom: string
    code: string
    creePar: string
    environnement: 'PRODUCTION' | 'SANDBOX'
    statut: 'valide' | 'suspended' | 'disabled'
    clesApi: number
}

const appRowsBase: Omit<AppRow, 'id'>[] = [
    { nom: 'Congo Shop', code: 'APP_7K2M9XQ', creePar: 'Isaac AKEBE', environnement: 'PRODUCTION', statut: 'valide', clesApi: 2 },
    { nom: 'Congo Shop Sandbox', code: 'APP_3T8L4RS', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 2 },
    { nom: 'TelCo Recharge', code: 'APP_9F1D2KP', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 3 },
    { nom: 'Marché Digital CI', code: 'APP_5B7N3WY', creePar: 'Joseph MOUAYA', environnement: 'PRODUCTION', statut: 'suspended', clesApi: 1 },
    { nom: 'Marché Digital CI Sandbox', code: 'APP_QW2E8UI', creePar: 'Joseph MOUAYA', environnement: 'SANDBOX', statut: 'valide', clesApi: 2 },
    { nom: 'PayCollect API', code: 'APP_2M9K7XZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'disabled', clesApi: 0 },
    { nom: 'École en ligne EDU+', code: 'APP_H4T6VBN', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 0 },
    { nom: 'Fast Delivery App', code: 'APP_L8R1QAZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 4 },
]

const appRows: AppRow[] = appRowsBase.map((row, index) => ({ id: index, ...row }))

const avatarGradients = ['bg-gradient-brand', 'bg-gradient-blue', 'bg-gradient-green', 'bg-gradient-kpi']

function initials(name: string) {
    return name.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

const statutTheme: Record<AppRow['statut'], { color: 'success' | 'warning' | 'error'; label: string }> = {
    valide: { color: 'success', label: 'Validée' },
    suspended: { color: 'warning', label: 'Suspendue' },
    disabled: { color: 'error', label: 'Désactivée' },
}

const filters = reactive({ environnement: '', statut: '' })

const filteredAppRows = computed(() => appRows.filter(row => {
    if (filters.environnement && row.environnement !== filters.environnement) return false
    if (filters.statut && row.statut !== filters.statut) return false
    return true
}))
</script>