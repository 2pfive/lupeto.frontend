<script setup lang="ts">

import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import CicsTransactionServerZosIcon from '@iconify-vue/carbon/cics-transaction-server-zos';
import { ChartBarBig, CircleCheck, CircleX, MoreVertical } from 'lucide-vue-next';
import StatCardComponent from '../../components/common/cards/StatCardComponent.vue';
import MiniAreaChart from '../../components/common/charts/MiniAreaChart.vue';
import TransactionsAreaChart from '../../components/common/charts/TransactionsAreaChart.vue';
import OperatorDonutChart from '../../components/common/charts/OperatorDonutChart.vue';
import TableComponent, { type TableColumn } from '../../components/common/tables/TableComponent.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import AirtelIcon from '@iconify-vue/simple-icons/airtel';
import OrangeMoneyIcon from '@iconify-vue/arcticons/orange-money';
import MtnMomoIcon from '@iconify-vue/arcticons/mtn-momo';
// import MymtnNgIcon from '@iconify-vue/arcticons/mymtn-ng';

interface TransactionRow {
    reference: string
    client: string
    montant: string
    operateur: string
    statut: 'succes' | 'echoue'
    date: string
}

const transactionColumns: TableColumn[] = [
    { key: 'reference', label: 'Référence', sortable: true },
    { key: 'client', label: 'Client' },
    { key: 'montant', label: 'Montant' },
    { key: 'operateur', label: 'Opérateur', sortable: true },
    { key: 'statut', label: 'Statut' },
    { key: 'date', label: 'Date' },
    { key: 'actions', label: '' },
]

const transactionRows: TransactionRow[] = [
    { reference: 'LP001254', client: 'Jean Dupont', montant: '15 000 FCFA', operateur: 'MTN MoMo', statut: 'succes', date: '18/06/2024 10:15' },
    { reference: 'LP001255', client: 'Marie Claire', montant: '4 500 FCFA', operateur: 'Orange Money', statut: 'succes', date: '18/06/2024 10:14' },
    { reference: 'LP001256', client: 'Alain Koffi', montant: '10 000 FCFA', operateur: 'Airtel Money', statut: 'echoue', date: '18/06/2024 10:12' },
    { reference: 'LP001257', client: 'Sophie Martin', montant: '7 500 FCFA', operateur: 'MTN MoMo', statut: 'succes', date: '18/06/2024 10:11' },
]

const WorkspaceColumns = [
    { key: 'utilisateur', label: 'utilisateur' },
    { key: 'mail', label: 'mail' },
    { key: 'role', label: 'role' },
    { key: 'statut', label: 'Statut' },
    { key: 'date', label: 'Date d\'ajout' },
]
const WorkspaceRows = [
    {
        utilisateur: "Isaac AKEBE",
        mail: "akebe.isaac@ayokai.com",
        role: "Super admin",
        statut: "actif",
        date: "21/07/2026"
    },
    {
        utilisateur: "Rigi ITOUA",
        mail: "rigi@gmail.com",
        role: "admin",
        statut: "actif",
        date: "21/07/2026"
    },
    {
        utilisateur: "Joseph MOUAYA",
        mail: "joseph@gmail.com",
        role: "développeur",
        statut: "inactif",
        date: "21/07/2026"
    }
]
const operatorColors: Record<string, any> = {
    'MTN MoMo': {
        color: '#FBBF24',
        icon: MtnMomoIcon,
        text: 'text-blue-300'
    },
    'Orange Money': {
        color: '#F59E0B',
        icon: OrangeMoneyIcon
    },
    'Airtel Money': {
        color: '#EF4444',
        icon: AirtelIcon
    },
    'Moov Money': {
        color: '#22C55E',
        icon: undefined
    },
}

const avatarGradients = ['bg-gradient-brand', 'bg-gradient-blue', 'bg-gradient-green', 'bg-gradient-kpi']

function initials(name: string) {
    return name.split(' ').map(part => part[0]).join('').toUpperCase()
}
</script>

<template>

    <main class="p-5 w-full flex flex-col  gap-8 flex-1 min-h-0 overflow-y-auto">
        <div class="flex items-center justify-between">
            <div class="flex flex-col gap-1">
                <h4 class="text-[1rem] font-extrabold text-main">Bonjour, Rigi ITOUA !</h4>
                <span class="text-light text-xs font-blod">Voici ce qui se passe aujourd'hui sur LupetoPay</span>
            </div>
            <div class="flex gap-3 items-center">
                <ButtonOutline>
                    Rafraîchir
                    <LucidIcon name="RefreshCcw" :size="14"></LucidIcon>
                </ButtonOutline>
                <div
                    class="p-2 cursor-pointer flex text-xs justify-center gap-3 font-semibold items-center bg-white rounded-xs border border-[var(--color-border)]">
                    <span>12 juin 2026 - 21 juillet-2026</span>
                    <LucidIcon name="Calendar" class="text-light" :size="14"></LucidIcon>
                </div>
            </div>

        </div>

        <div class="grid grid-cols-4 gap-5">
            <StatCardComponent color="purple" title="Transactions" value="15 632" trend="+12.5% vs semaine dernière"
                :icon="CicsTransactionServerZosIcon">
                <MiniAreaChart color="rgba(255,255,255,0.5)" :data="[38, 45, 40, 52, 38, 60, 40, 68, 50, 56]" />
            </StatCardComponent>

            <StatCardComponent color="blue" title="Volume total" value="8 500 000 FCFA"
                trend="+18.7% vs semaine dernière" :icon="ChartBarBig">
                <MiniAreaChart color="rgba(255,255,255,0.5)" :data="[38, 45, 40, 52, 38, 60, 40, 68, 30, 25]" />
            </StatCardComponent>

            <StatCardComponent color="green" title="Taux de succès" value="98.7%" trend="+2.1% vs semaine dernière"
                :icon="CircleCheck">
                <MiniAreaChart color="#22C55E" :data="[92, 94, 93, 95, 96, 95, 97, 96, 98, 98.7]" />
            </StatCardComponent>

            <StatCardComponent color="red" title="Transactions échouées" value="1.3%" trend="-0.4% vs semaine dernière"
                :icon="CircleX">
                <MiniAreaChart color="#EF4444" :data="[2.1, 1.9, 2.3, 1.8, 2.0, 1.6, 1.5, 1.7, 1.4, 1.3]" />
            </StatCardComponent>
        </div>

        <div class="grid grid-cols-3 gap-5">
            <div
                class="col-span-2 bg-white border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-main">Évolution des transactions</span>
                    <div
                        class="flex items-center gap-2 text-xs font-semibold text-muted border border-[var(--color-border)] rounded-xs px-3 py-1.5 cursor-pointer">
                        <span>7 derniers jours</span>
                        <LucidIcon name="ChevronDown" :size="14"></LucidIcon>
                    </div>
                </div>
                <div class="flex-1 min-h-0">
                    <TransactionsAreaChart />
                </div>
            </div>

            <div class="bg-white border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
                <span class="text-xs font-extrabold text-main">Répartition par opérateur</span>
                <div class="flex-1 flex items-center">
                    <OperatorDonutChart />
                </div>
            </div>

        </div>
        <div class="bg-white w-full border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
            <div class="flex justify-between w-full items-center">
                <span class="text-xs font-extrabold text-main">Dernières transactions</span>
                <ButtonOutline>Voir tout</ButtonOutline>
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto text-xs">
                <TableComponent :columns="transactionColumns" :rows="transactionRows" row-key="reference">
                    <template #reference="{ row }">
                        <span class="text-primary font-extrabold text-[10px]">{{ row.reference }}</span>
                    </template>

                    <template #client="{ row, index }">
                        <div class="flex items-center gap-2">
                            <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                                :class="avatarGradients[index % avatarGradients.length]">
                                {{ initials(row.client) }}
                            </div>
                            <span class="text-main text-xs font-medium">{{ row.client }}</span>
                        </div>
                    </template>
                    <template #montant="{ row }">
                        <span class="text-main font-extrabold ">{{ row.montant }}</span>
                    </template>
                    <template #operateur="{ value }">
                        <div class="flex items-center gap-2">
                            <div :class="`w-6 h-6 rounded-full flex items-center justify-center ${operatorColors[value].text ?? 'text-white'} shrink-0 operator-badge`"
                                :style="{ background: operatorColors[value].color }">
                                <component :is="operatorColors[value].icon" width="18"></component>
                            </div>
                            <span class="text-main text-xs">{{ value }}</span>
                        </div>
                    </template>

                    <template #statut="{ value }">
                        <TagComponent :color="value === 'succes' ? 'success' : 'error'">
                            {{ value === 'succes' ? 'Succès' : 'Échoué' }}
                        </TagComponent>
                    </template>

                    <template #actions>
                        <button type="button" class="text-light hover:text-main cursor-pointer p-1">
                            <MoreVertical :size="16" />
                        </button>
                    </template>
                </TableComponent>
            </div>
        </div>

        <div class="bg-white w-full border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
            <div class="flex justify-between w-full items-center">
                <span class="text-xs font-extrabold text-main">Membres</span>
                <ButtonOutline>Ajouter</ButtonOutline>
            </div>
            <TableComponent :columns="WorkspaceColumns" :rows="WorkspaceRows">
                <template #utilisateur="{ row, index }">
                    <div class="flex items-center gap-2">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                            :class="avatarGradients[index % avatarGradients.length]">
                            {{ initials(row.utilisateur) }}
                        </div>
                        <span class="text-main text-xs font-medium">{{ row.utilisateur }}</span>
                    </div>
                </template>
                <template #statut="{ value }">
                    <TagComponent :color="value === 'actif' ? 'primary' : 'error'">
                        {{ value === 'actif' ? 'Actif' : 'Inactif' }}
                    </TagComponent>
                </template>
            </TableComponent>
        </div>
    </main>
</template>

<style scoped>
.operator-badge :deep(path) {
    stroke-width: 3.5;
}
</style>