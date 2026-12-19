<script setup lang="ts">

import { computed, onMounted, ref } from 'vue';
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
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import AirtelIcon from '@iconify-vue/simple-icons/airtel';
import OrangeMoneyIcon from '@iconify-vue/arcticons/orange-money';
import MtnMomoIcon from '@iconify-vue/arcticons/mtn-momo';
import useAuthStore, { ClientMappedRoles } from '../../stores/auth';
import useWorkspaceStore from '../../stores/workspace';
import { PaymentDashboardService, type Payment, type PaymentStatus } from '../../services/payment';

interface TransactionRow {
    reference: string
    client: string
    montant: string
    operateur: string
    statut: 'succes' | 'echoue' | 'en_attente'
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

const membersColumns = [
    { key: 'utilisateur', label: 'Utilisateur' },
    { key: 'mail', label: 'E-mail' },
    { key: 'role', label: 'Rôle' },
]

const operatorColors: Record<string, { color: string; icon: any }> = {
    'MTN MoMo': { color: '#FBBF24', icon: MtnMomoIcon },
    'Orange Money': { color: '#F59E0B', icon: OrangeMoneyIcon },
    'Airtel Money': { color: '#EF4444', icon: AirtelIcon },
    'Moov Money': { color: '#22C55E', icon: undefined },
    'Autre': { color: '#9CA3AF', icon: undefined },
}

/** Le code opérateur est un texte libre fourni par le marchand : on le ramène aux
 * libellés connus de l'UI, avec un repli générique pour tout le reste. */
function normalizeOperator(code: string | null): string {
    const value = (code ?? '').toLowerCase()
    if (value.includes('mtn')) return 'MTN MoMo'
    if (value.includes('orange')) return 'Orange Money'
    if (value.includes('airtel')) return 'Airtel Money'
    if (value.includes('moov')) return 'Moov Money'
    return 'Autre'
}

const avatarGradients = ['bg-gradient-brand', 'bg-gradient-blue', 'bg-gradient-green', 'bg-gradient-kpi']

function initials(name: string) {
    if (name.includes(' ')) return name.split(' ').map(part => part[0]).join('').toUpperCase()
    return name.slice(0, 2).toUpperCase()
}

// ---------------------------------------------------------------------
// Chargement des données réelles : paiements du workspace sur 14 jours
// (7 jours courants + 7 jours de comparaison), membres du workspace.
// ---------------------------------------------------------------------

const authStore = useAuthStore()
const workspaceStore = useWorkspaceStore()

const DAYS = 7
const loading = ref(true)
const error = ref('')
const payments = ref<Payment[]>([])

const now = new Date()
function daysAgo(n: number) {
    const d = new Date(now)
    d.setDate(d.getDate() - n)
    d.setHours(0, 0, 0, 0)
    return d
}
const currentStart = daysAgo(DAYS)
const previousStart = daysAgo(DAYS * 2)

function isSameDay(a: Date, b: Date) {
    return a.toDateString() === b.toDateString()
}

async function load() {
    loading.value = true
    error.value = ''
    try {
        // Au rechargement de la page, `workspace` n'est pas encore restauré (il n'est
        // pas persisté, seul App.vue le re-fetch de façon asynchrone au montage).
        if (!authStore.workspace?.id) {
            await authStore.fetchCurrentUser()
        }
        const workspaceId = authStore.workspace?.id
        if (!workspaceId) return

        const [paymentsResponse] = await Promise.all([
            PaymentDashboardService.listForWorkspace(workspaceId, { from: previousStart.toISOString() }),
            workspaceStore.details ? Promise.resolve() : workspaceStore.loadWorkspaceDetails(workspaceId).catch(() => undefined),
        ])
        payments.value = paymentsResponse.data.items
    } catch (err: any) {
        error.value = err?.message || 'Impossible de charger le tableau de bord'
    } finally {
        loading.value = false
    }
}
onMounted(load)

const currentItems = computed(() => payments.value.filter(p => new Date(p.created_at) >= currentStart))
const previousItems = computed(() => payments.value.filter(p => {
    const d = new Date(p.created_at)
    return d >= previousStart && d < currentStart
}))

const TERMINAL: PaymentStatus[] = ['SUCCESSFUL', 'FAILED', 'EXPIRED']

function summarize(items: Payment[]) {
    const total = items.length
    const successful = items.filter(p => p.status === 'SUCCESSFUL')
    const terminal = items.filter(p => TERMINAL.includes(p.status))
    const failed = items.filter(p => p.status === 'FAILED' || p.status === 'EXPIRED')
    const successRate = terminal.length ? (successful.length / terminal.length) * 100 : null
    const failedRate = terminal.length ? (failed.length / terminal.length) * 100 : null
    const amountByCurrency: Record<string, number> = {}
    for (const p of successful) {
        amountByCurrency[p.currency] = (amountByCurrency[p.currency] ?? 0) + Number(p.amount)
    }
    return { total, successRate, failedRate, amountByCurrency }
}

const currentSummary = computed(() => summarize(currentItems.value))
const previousSummary = computed(() => summarize(previousItems.value))

function volumeLabel(amountByCurrency: Record<string, number>) {
    const entries = Object.entries(amountByCurrency)
    if (!entries.length) return '0 FCFA'
    return entries.map(([currency, amount]) => `${amount.toLocaleString('fr-FR')} ${currency}`).join(' + ')
}

function totalVolume(amountByCurrency: Record<string, number>) {
    return Object.values(amountByCurrency).reduce((sum, v) => sum + v, 0)
}

/** Variation relative en % ; absente si la période précédente est vide (division par zéro). */
function countTrend(current: number, previous: number): string {
    if (previous === 0) return current > 0 ? 'Nouveau vs période préc.' : 'Stable vs période préc.'
    const pct = Math.round(((current - previous) / previous) * 1000) / 10
    const sign = pct >= 0 ? '+' : ''
    return `${sign}${pct}% vs 7 jours préc.`
}

/** Les taux sont déjà des pourcentages : on compare en points. */
function rateTrend(current: number | null, previous: number | null): string {
    if (current == null || previous == null) return 'Aucune donnée vs période préc.'
    const points = Math.round((current - previous) * 10) / 10
    const sign = points >= 0 ? '+' : ''
    return `${sign}${points} pt vs 7 jours préc.`
}

const statTransactions = computed(() => currentSummary.value.total.toLocaleString('fr-FR'))
const statTransactionsTrend = computed(() => countTrend(currentSummary.value.total, previousSummary.value.total))

const statVolume = computed(() => volumeLabel(currentSummary.value.amountByCurrency))
const statVolumeTrend = computed(() => countTrend(
    totalVolume(currentSummary.value.amountByCurrency),
    totalVolume(previousSummary.value.amountByCurrency),
))

const statSuccessRate = computed(() => currentSummary.value.successRate != null ? `${currentSummary.value.successRate.toFixed(1)}%` : '—')
const statSuccessTrend = computed(() => rateTrend(currentSummary.value.successRate, previousSummary.value.successRate))

const statFailedRate = computed(() => currentSummary.value.failedRate != null ? `${currentSummary.value.failedRate.toFixed(1)}%` : '—')
const statFailedTrend = computed(() => rateTrend(currentSummary.value.failedRate, previousSummary.value.failedRate))

// Mini-graphiques des cartes : nombre de transactions par jour sur la période
function dailyCounts(items: Payment[], from: Date, days: number) {
    const buckets = Array.from({ length: days }, (_, i) => {
        const d = new Date(from)
        d.setDate(d.getDate() + i)
        return { date: d, count: 0 }
    })
    for (const p of items) {
        const d = new Date(p.created_at)
        const bucket = buckets.find(b => isSameDay(b.date, d))
        if (bucket) bucket.count++
    }
    return buckets
}

const currentDaily = computed(() => dailyCounts(currentItems.value, currentStart, DAYS))
const transactionsSeries = computed(() => currentDaily.value.map(b => b.count))
const transactionsCategories = computed(() => currentDaily.value.map(b => b.date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })))

// Répartition par opérateur (donut) : part des transactions de la période par opérateur.
const operatorLegend = computed(() => {
    const items = currentItems.value
    if (!items.length) return []
    const counts: Record<string, number> = {}
    for (const p of items) {
        const label = normalizeOperator(p.operator)
        counts[label] = (counts[label] ?? 0) + 1
    }
    return Object.entries(counts)
        .map(([label, count]) => ({
            label,
            value: Math.round((count / items.length) * 100),
            color: operatorColors[label]?.color ?? operatorColors['Autre'].color,
        }))
        .sort((a, b) => b.value - a.value)
})
const operatorCenterValue = computed(() => {
    const amount = totalVolume(currentSummary.value.amountByCurrency)
    return amount >= 1_000_000 ? `${(amount / 1_000_000).toFixed(1)}M` : amount.toLocaleString('fr-FR')
})
const operatorCenterLabel = computed(() => Object.keys(currentSummary.value.amountByCurrency)[0] ?? 'FCFA')

// Dernières transactions : les plus récentes, quelle que soit la fenêtre de comparaison.
const statusLabels: Record<PaymentStatus, { label: string; statut: TransactionRow['statut'] }> = {
    SUCCESSFUL: { label: 'Succès', statut: 'succes' },
    FAILED: { label: 'Échoué', statut: 'echoue' },
    EXPIRED: { label: 'Expiré', statut: 'echoue' },
    PENDING: { label: 'En attente', statut: 'en_attente' },
    PROCESSING: { label: 'En cours', statut: 'en_attente' },
}

const transactionRows = computed<TransactionRow[]>(() =>
    [...payments.value]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 6)
        .map(p => ({
            reference: p.merchant_reference,
            client: p.payer.msisdn,
            montant: `${Number(p.amount).toLocaleString('fr-FR')} ${p.currency}`,
            operateur: normalizeOperator(p.operator),
            statut: statusLabels[p.status]?.statut ?? 'en_attente',
            date: new Date(p.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }),
        }))
)
const statusDisplay: Record<TransactionRow['statut'], { color: 'success' | 'error' | 'warning'; label: string }> = {
    succes: { color: 'success', label: 'Succès' },
    echoue: { color: 'error', label: 'Échoué' },
    en_attente: { color: 'warning', label: 'En attente' },
}

// Membres du workspace : propriétaire + membres, avec leur rôle.
const memberRows = computed(() => {
    const details = workspaceStore.details
    if (!details) return []
    const owner = { utilisateur: `${details.owner.firstname} ${details.owner.lastname}`.trim(), mail: details.owner.email, role: 'Propriétaire' }
    const members = details.members.map(m => ({
        utilisateur: `${m.account.firstname} ${m.account.lastname}`.trim(),
        mail: m.account.email,
        role: ClientMappedRoles[m.account.role as keyof typeof ClientMappedRoles] ?? m.account.role ?? '—',
    }))
    return [owner, ...members]
})

const dateRangeLabel = computed(() => {
    const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
    return `${fmt(currentStart)} - ${fmt(now)}`
})
</script>

<template>

    <main class="p-5 w-full flex flex-col  gap-8 flex-1 min-h-0 overflow-y-auto">
        <div class="flex items-center justify-between">
            <div class="flex flex-col gap-1">
                <h4 class="text-[1rem] font-extrabold text-main">Bonjour, {{ authStore.user?.firstname || '' }} !</h4>
                <span class="text-light text-xs font-blod">Voici ce qui se passe aujourd'hui sur LupétoPay</span>
            </div>
            <div class="flex gap-3 items-center">
                <ButtonOutline :disabled="loading" @click="load">
                    Rafraîchir
                    <LucidIcon name="RefreshCcw" :size="14"></LucidIcon>
                </ButtonOutline>
                <div
                    class="p-2 cursor-pointer flex text-xs justify-center gap-3 font-semibold items-center bg-white rounded-xs border border-[var(--color-border)]">
                    <span>{{ dateRangeLabel }}</span>
                    <LucidIcon name="Calendar" class="text-light" :size="14"></LucidIcon>
                </div>
            </div>

        </div>

        <div v-if="error" class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
            <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
            <span>{{ error }}</span>
        </div>

        <div v-if="loading && !payments.length" class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement du tableau de bord…</span>
        </div>

        <template v-else>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCardComponent color="purple" title="Transactions" :value="statTransactions" :trend="statTransactionsTrend"
                :icon="CicsTransactionServerZosIcon">
                <MiniAreaChart color="rgba(255,255,255,0.5)" :data="transactionsSeries.length ? transactionsSeries : [0, 0]" />
            </StatCardComponent>

            <StatCardComponent color="blue" title="Volume total" :value="statVolume"
                :trend="statVolumeTrend" :icon="ChartBarBig">
                <MiniAreaChart color="rgba(255,255,255,0.5)" :data="transactionsSeries.length ? transactionsSeries : [0, 0]" />
            </StatCardComponent>

            <StatCardComponent color="green" title="Taux de succès" :value="statSuccessRate" :trend="statSuccessTrend"
                :icon="CircleCheck">
                <MiniAreaChart color="#22C55E" :data="transactionsSeries.length ? transactionsSeries : [0, 0]" />
            </StatCardComponent>

            <StatCardComponent color="red" title="Transactions échouées" :value="statFailedRate" :trend="statFailedTrend"
                :icon="CircleX">
                <MiniAreaChart color="#EF4444" :data="transactionsSeries.length ? transactionsSeries : [0, 0]" />
            </StatCardComponent>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div
                class="lg:col-span-2 bg-white border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-main">Évolution des transactions</span>
                    <div
                        class="flex items-center gap-2 text-xs font-semibold text-muted border border-[var(--color-border)] rounded-xs px-3 py-1.5 cursor-pointer">
                        <span>7 derniers jours</span>
                        <LucidIcon name="ChevronDown" :size="14"></LucidIcon>
                    </div>
                </div>
                <div class="flex-1 min-h-0">
                    <TransactionsAreaChart :categories="transactionsCategories" :data="transactionsSeries" />
                </div>
            </div>

            <div class="bg-white border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
                <span class="text-xs font-extrabold text-main">Répartition par opérateur</span>
                <div class="flex-1 flex items-center">
                    <OperatorDonutChart :legend="operatorLegend" :center-value="operatorCenterValue" :center-label="operatorCenterLabel" />
                </div>
            </div>

        </div>
        <div class="bg-white w-full border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
            <div class="flex justify-between w-full items-center">
                <span class="text-xs font-extrabold text-main">Dernières transactions</span>
                <ButtonOutline @click="$router.push({ name: 'transactions' })">Voir tout</ButtonOutline>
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
                            <div :class="`w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 operator-badge`"
                                :style="{ background: operatorColors[value]?.color ?? operatorColors['Autre'].color }">
                                <component :is="operatorColors[value]?.icon" width="18"></component>
                            </div>
                            <span class="text-main text-xs">{{ value }}</span>
                        </div>
                    </template>

                    <template #statut="{ value }">
                        <TagComponent :color="statusDisplay[value as TransactionRow['statut']].color">
                            {{ statusDisplay[value as TransactionRow['statut']].label }}
                        </TagComponent>
                    </template>

                    <template #actions>
                        <button type="button" class="text-light hover:text-main cursor-pointer p-1">
                            <MoreVertical :size="16" />
                        </button>
                    </template>
                </TableComponent>
                <span v-if="!transactionRows.length" class="text-light font-semibold text-center py-8 block">Aucune transaction récente</span>
            </div>
        </div>

        <div class="bg-white w-full border border-[var(--color-border)] rounded-xs p-5 flex flex-col gap-4 h-[340px]">
            <div class="flex justify-between w-full items-center">
                <span class="text-xs font-extrabold text-main">Membres</span>
                <ButtonOutline @click="$router.push({ name: 'settings-workspace' })">Voir tout</ButtonOutline>
            </div>
            <TableComponent :columns="membersColumns" :rows="memberRows">
                <template #utilisateur="{ row, index }">
                    <div class="flex items-center gap-2">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                            :class="avatarGradients[index % avatarGradients.length]">
                            {{ initials(row.utilisateur) }}
                        </div>
                        <span class="text-main text-xs font-medium">{{ row.utilisateur }}</span>
                    </div>
                </template>
            </TableComponent>
            <span v-if="!memberRows.length" class="text-light font-semibold text-center py-8 block">Aucun membre</span>
        </div>
        </template>
    </main>
</template>

<style scoped>
.operator-badge :deep(path) {
    stroke-width: 3.5;
}
</style>
