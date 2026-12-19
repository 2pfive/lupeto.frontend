<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="Webhook" title="Webhooks"
            subtitle="Historique des messages envoyés à vos serveurs à la fin de chaque paiement : livrés, en attente de nouvelle tentative ou abandonnés." />

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
            <KpiCard title="Envois" :value="`${totalSent}`" icon="Webhook" color="primary">
                <span class="text-light font-semibold">Sur la période choisie</span>
            </KpiCard>
            <KpiCard title="Livrés" :value="`${counts.DELIVERED}`" icon="BadgeCheck" color="success">
                <span class="text-light font-semibold">{{ deliveryRate }}</span>
            </KpiCard>
            <KpiCard title="En attente" :value="`${counts.PENDING}`" icon="Clock" color="warning">
                <span class="text-light font-semibold">Nouvelle tentative prévue</span>
            </KpiCard>
            <KpiCard title="Abandonnés" :value="`${counts.FAILED}`" icon="BadgeAlert" color="violet">
                <span class="text-light font-semibold">Échec après toutes les tentatives</span>
            </KpiCard>
        </div>

        <div class="flex items-center justify-end">
            <button type="button" @click="load" :disabled="loading"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 bg-white cursor-pointer hover:bg-[var(--color-surface-hover)] disabled:opacity-50">
                <RefreshCcw :size="13" :class="{ 'animate-spin': loading }" /> Actualiser
            </button>
        </div>

        <AlertMessage v-if="error" tone="error">{{ error }}</AlertMessage>
        <AlertMessage v-else-if="!loading && !appsWithWebhook" tone="info">
            Aucune de vos applications n'a de webhook configuré. Ouvrez une application puis « Configurer le webhook » pour être
            prévenu à la fin de chaque paiement.
        </AlertMessage>

        <DataTableComponent title="Envois de webhooks" search-placeholder="Rechercher une référence, une URL…" :columns="columns"
            :rows="filteredRows" row-key="id" :page-size="10" :loading="loading" empty-text="Aucun envoi sur cette période.">
            <template #filters>
                <TableFilterSelect v-model="filters.status" placeholder="Statut" :options="STATUS_OPTIONS" />
                <TableFilterSelect v-model="filters.application" placeholder="Application" :options="applicationOptions" />
                <TableFilterSelect v-model="filters.period" placeholder="Période" :options="PERIOD_OPTIONS" />
            </template>

            <template #heure="{ value }"><span class="text-muted font-semibold whitespace-nowrap">{{ value }}</span></template>
            <template #evenement="{ value }"><span class="font-mono text-[11px] text-main">{{ value }}</span></template>
            <template #statut="{ value, row }"><TagComponent :color="row.statutColor">{{ value }}</TagComponent></template>
            <template #url="{ value }"><span class="font-mono text-[11px] text-muted break-all">{{ value }}</span></template>
            <template #detail="{ value }"><span class="text-muted">{{ value }}</span></template>
        </DataTableComponent>

        <span v-if="truncated" class="text-[11px] text-light">Affichage limité aux 100 envois les plus récents correspondant aux filtres.</span>
    </main>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { RefreshCcw, Webhook } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';
import useAuthStore from '../../stores/auth';
import { useAppStore } from '../../stores/app-merchant';
import { MerchantAppService, type WebhookDeliveriesPage, type WebhookDelivery } from '../../services/merchant-app';
import { errorMessage } from '../../services/api/request';
import { formatAmount, formatDateTime, periodStart } from '../../utils/payments';

const authStore = useAuthStore()
const appStore = useAppStore()

const loading = ref(false)
const error = ref('')
const data = ref<WebhookDeliveriesPage | null>(null)
const filters = reactive({ status: '', application: '', period: '7' })

const workspaceId = computed(() => authStore.workspace?.id ?? '')
const PAGE_LIMIT = 100

const STATUS_OPTIONS = [
    { label: 'Livré', value: 'DELIVERED' },
    { label: 'En attente de nouvelle tentative', value: 'PENDING' },
    { label: 'Abandonné', value: 'FAILED' },
]
const PERIOD_OPTIONS = [
    { label: 'Dernières 24 h', value: '1' },
    { label: '7 derniers jours', value: '7' },
    { label: '30 derniers jours', value: '30' },
]

const STATUS_THEME: Record<WebhookDelivery['status'], { label: string; color: 'success' | 'warning' | 'error' }> = {
    DELIVERED: { label: 'Livré', color: 'success' },
    PENDING: { label: 'Nouvelle tentative prévue', color: 'warning' },
    FAILED: { label: 'Abandonné', color: 'error' },
}

const counts = computed(() => data.value?.counts ?? { DELIVERED: 0, PENDING: 0, FAILED: 0 })
const totalSent = computed(() => counts.value.DELIVERED + counts.value.PENDING + counts.value.FAILED)
const deliveryRate = computed(() => totalSent.value ? `${Math.round((counts.value.DELIVERED / totalSent.value) * 100)} % des envois` : 'Aucun envoi')

const appName = (id: string) => appStore.appList.find((a) => String(a.id) === id)?.nom ?? 'Application supprimée'
const applicationOptions = computed(() => appStore.appList.map((a) => ({ label: a.nom, value: String(a.id) })))
const appsWithWebhook = computed(() => appStore.appList.some((a) => !!a.webhookUrl) || (data.value?.total ?? 0) > 0)

const columns: TableColumn[] = [
    { key: 'heure', label: 'Date' },
    { key: 'evenement', label: 'Événement' },
    { key: 'reference', label: 'Paiement' },
    { key: 'application', label: 'Application' },
    { key: 'url', label: 'Adresse appelée' },
    { key: 'statut', label: 'Statut' },
    { key: 'tentatives', label: 'Tentatives' },
    { key: 'detail', label: 'Détail' },
]

function detailOf(row: WebhookDelivery) {
    if (row.status === 'DELIVERED') return `HTTP ${row.last_http_status ?? 200}`
    const next = row.status === 'PENDING' && row.next_attempt_at ? ` Prochaine tentative : ${formatDateTime(row.next_attempt_at)}.` : ''
    return `${row.last_error ?? 'Aucune réponse'}${next}`
}

const filteredRows = computed(() => (data.value?.items ?? []).map((row) => ({
    id: row.id,
    heure: formatDateTime(row.created_at),
    evenement: row.event_type,
    reference: row.merchant_reference ? `${row.merchant_reference}${row.amount ? ` · ${formatAmount(row.amount, row.currency ?? '')}` : ''}` : '—',
    application: appName(row.application_id),
    url: row.url,
    statut: STATUS_THEME[row.status].label,
    statutColor: STATUS_THEME[row.status].color,
    tentatives: String(row.attempts),
    detail: detailOf(row),
})))

const truncated = computed(() => (data.value?.total ?? 0) > (data.value?.items.length ?? 0))

async function load() {
    if (!workspaceId.value) return
    loading.value = true
    error.value = ''
    try {
        if (!appStore.appList.length) await appStore.fetchApp(workspaceId.value)
        data.value = await MerchantAppService.getWebhookDeliveries(workspaceId.value, {
            status: filters.status,
            application_id: filters.application,
            from: periodStart(filters.period),
            page_size: PAGE_LIMIT,
        })
    } catch (err: any) {
        error.value = errorMessage(err, "Impossible de charger l'historique des webhooks")
    } finally {
        loading.value = false
    }
}

watch(() => [filters.status, filters.application, filters.period], load)
watch(workspaceId, load)
onMounted(load)
</script>
