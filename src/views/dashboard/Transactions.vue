<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="ArrowLeftRight" title="Transactions"
            subtitle="Suivez en temps réel les paiements reçus par les applications de votre workspace.">
            <TableFilterSelect v-model="period" :options="PERIODS" />
            <ButtonOutline @click="load">
                <RefreshCcw :size="14" :class="{ 'animate-spin': loading }" />
                Actualiser
            </ButtonOutline>
        </PageHeader>

        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
            <KpiCard title="Transactions" :value="`${summary?.total ?? 0}`" icon="ArrowLeftRight" color="primary">
                <span class="text-light font-semibold">{{ summary?.in_progress ?? 0 }} en cours</span>
            </KpiCard>
            <KpiCard title="Montant encaissé" :value="collectedLabel" icon="Wallet" color="success">
                <span class="text-light font-semibold">{{ summary?.counts.SUCCESSFUL ?? 0 }} paiement(s) réussi(s)</span>
            </KpiCard>
            <KpiCard title="Taux de réussite" :value="successRateLabel" icon="TrendingUp" color="blue">
                <span class="text-light font-semibold">Sur les transactions terminées</span>
            </KpiCard>
            <KpiCard title="Échecs" :value="`${failedCount}`" icon="BanknoteX" color="warning">
                <span class="text-light font-semibold">
                    {{ summary?.counts.FAILED ?? 0 }} échouée(s) · {{ summary?.counts.EXPIRED ?? 0 }} expirée(s)
                </span>
            </KpiCard>
        </div>

        <TransactionsTrendChart :payments="payments" :period="period" :loading="loading" />

        <AlertMessage v-if="truncated" tone="info">
            Seules les 500 transactions les plus récentes sont affichées. Affinez la période ou les filtres pour voir les autres.
        </AlertMessage>

        <DataTableComponent title="Historique des transactions" search-placeholder="Rechercher une référence, un numéro…"
            :columns="columns" :rows="rows" :loading="loading" row-key="id" :page-size="10" rows-clickable
            :search-keys="['merchant_reference', 'msisdn', 'application', 'id', 'operator_transaction_id']"
            empty-text="Aucune transaction pour ces critères." @row-click="openDetail">
            <template #filters>
                <TableFilterSelect v-model="filters.status" placeholder="Tous les statuts" :options="STATUS_OPTIONS" />
                <TableFilterSelect v-model="filters.environment" placeholder="Tous environnements" :options="ENV_OPTIONS" />
                <TableFilterSelect v-if="appOptions.length" v-model="filters.application_id" placeholder="Toutes les applications"
                    :options="appOptions" />
            </template>

            <template #merchant_reference="{ row }">
                <div class="flex flex-col">
                    <span class="text-main font-bold">{{ row.merchant_reference }}</span>
                    <span class="text-light font-semibold text-[10px]">{{ row.id.slice(0, 8) }}…</span>
                </div>
            </template>
            <template #amount="{ row }">
                <span class="font-bold">{{ formatAmount(row.amount, row.currency) }}</span>
            </template>
            <template #msisdn="{ row }">{{ formatMsisdn(row.msisdn) }}</template>
            <template #operator="{ row }">{{ row.operator ? (OPERATOR_LABELS[row.operator] ?? row.operator) : '—' }}</template>
            <template #status="{ row }">
                <TagComponent :color="PAYMENT_STATUS[row.status as PaymentStatus].color">
                    {{ PAYMENT_STATUS[row.status as PaymentStatus].label }}
                </TagComponent>
            </template>
            <template #environment="{ row }">
                <TagComponent :color="row.environment === 'PRODUCTION' ? 'success' : 'neutral'">
                    {{ row.environment === 'PRODUCTION' ? 'Production' : 'Sandbox' }}
                </TagComponent>
            </template>
            <template #created_at="{ row }">{{ formatDateTime(row.created_at) }}</template>
        </DataTableComponent>
    </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ArrowLeftRight, RefreshCcw } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import PaymentDetailPanel from '../../components/transactions/PaymentDetailPanel.vue';
import TransactionsTrendChart from '../../components/transactions/TransactionsTrendChart.vue';
import useAuthStore from '../../stores/auth';
import { useAppStore } from '../../stores/app-merchant';
import useModalManager from '../../stores/useModalManager.ts';
import { PaymentDashboardService, type Payment, type PaymentStatus, type PaymentSummary } from '../../services/payment';
import { errorMessage } from '../../services/api/request';
import {
    OPERATOR_LABELS, PAYMENT_STATUS, formatAmount, formatDateTime, formatMsisdn, periodStart,
} from '../../utils/payments';

const PERIODS = [
    { label: "Aujourd'hui", value: '1' },
    { label: '7 derniers jours', value: '7' },
    { label: '30 derniers jours', value: '30' },
    { label: '90 derniers jours', value: '90' },
    { label: 'Toute la période', value: 'all' },
]
const STATUS_OPTIONS = (Object.keys(PAYMENT_STATUS) as PaymentStatus[]).map((status) => ({
    label: PAYMENT_STATUS[status].label, value: status,
}))
const ENV_OPTIONS = [
    { label: 'Production', value: 'PRODUCTION' },
    { label: 'Sandbox', value: 'SANDBOX' },
]

const columns = [
    { key: 'merchant_reference', label: 'Référence' },
    { key: 'application', label: 'Application' },
    { key: 'amount', label: 'Montant' },
    { key: 'msisdn', label: 'Payeur' },
    { key: 'operator', label: 'Opérateur' },
    { key: 'status', label: 'Statut' },
    { key: 'environment', label: 'Environnement' },
    { key: 'created_at', label: 'Date' },
]

const authStore = useAuthStore()
const appStore = useAppStore()
const modal = useModalManager()

const period = ref('30')
const filters = reactive({ status: '', environment: '', application_id: '' })
const payments = ref<Payment[]>([])
const summary = ref<PaymentSummary | null>(null)
const truncated = ref(false)
const loading = ref(false)
const error = ref('')

const workspaceId = computed(() => authStore.workspace?.id ?? '')

const appNames = computed(() => Object.fromEntries(appStore.appList.map((app) => [String(app.id), app.nom])))
const appOptions = computed(() => appStore.appList.map((app) => ({ label: app.nom, value: String(app.id) })))

const rows = computed(() => payments.value.map((payment) => ({
    ...payment,
    msisdn: payment.payer.msisdn,
    application: appNames.value[payment.application_id] ?? 'Application supprimée',
})))

const collectedLabel = computed(() => {
    const amounts = Object.entries(summary.value?.successful_amount ?? {})
    return amounts.length ? amounts.map(([currency, amount]) => formatAmount(amount, currency)).join(' · ') : '0 XAF'
})
const successRateLabel = computed(() =>
    summary.value?.success_rate === null || summary.value?.success_rate === undefined
        ? '—'
        : `${summary.value.success_rate.toLocaleString('fr-FR')} %`
)
const failedCount = computed(() => (summary.value?.counts.FAILED ?? 0) + (summary.value?.counts.EXPIRED ?? 0))

async function load() {
    if (!workspaceId.value) return
    loading.value = true
    error.value = ''
    try {
        const response = await PaymentDashboardService.listForWorkspace(workspaceId.value, {
            ...filters,
            from: periodStart(period.value),
        })
        payments.value = response.data.items
        summary.value = response.data.summary
        truncated.value = response.data.truncated
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de récupérer les transactions')
    } finally {
        loading.value = false
    }
}

function openDetail(row: Record<string, any>) {
    modal.openFormModal(PaymentDetailPanel, {
        workspaceId: workspaceId.value,
        paymentId: row.id,
        applicationName: row.application,
    })
}

// Le workspace arrive avec /client/me au démarrage ; les noms d'applications
// servent uniquement à l'affichage et au filtre.
watch(workspaceId, (id) => {
    if (!id) return
    if (!appStore.appList.length) appStore.fetchApp(id)
    load()
}, { immediate: true })

watch([period, () => ({ ...filters })], load, { deep: true })
</script>
