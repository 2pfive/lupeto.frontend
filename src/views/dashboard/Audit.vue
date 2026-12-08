<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="NotepadTextDashed" title="Logs & Événements"
            subtitle="Connexions, invitations, membres, modifications des applications et cycle de vie des paiements de votre workspace." />

        <div class="flex items-center justify-between gap-3 flex-wrap">
            <TabSwitch v-model="tab" :tabs="tabs" />
            <button type="button" @click="load" :disabled="loading"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 bg-white cursor-pointer hover:bg-[var(--color-surface-hover)] disabled:opacity-50">
                <RefreshCcw :size="13" :class="{ 'animate-spin': loading }" /> Actualiser
            </button>
        </div>

        <AlertMessage v-if="errors[tab]" :tone="errors[tab].startsWith('Réservé') ? 'info' : 'error'">{{ errors[tab] }}</AlertMessage>
        <AlertMessage v-if="tab === 'activity' && !errors.activity" tone="info">
            Ce journal expose les adresses IP des membres : il est réservé au propriétaire et aux administrateurs du workspace.
        </AlertMessage>

        <DataTableComponent :title="tableTitle" :search-placeholder="searchPlaceholder" :columns="columns" :rows="filteredRows"
            row-key="id" :page-size="10" :loading="loading" empty-text="Aucun événement sur cette période.">
            <template #filters>
                <TableFilterSelect v-model="filters.type" placeholder="Type d'événement" :options="typeOptions" />
                <TableFilterSelect v-model="filters.period" placeholder="Période" :options="PERIOD_OPTIONS" />
            </template>

            <template #heure="{ value }"><span class="text-muted font-semibold whitespace-nowrap">{{ value }}</span></template>

            <template #evenement="{ row }">
                <div class="flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full flex items-center justify-center shrink-0" :class="TONE_CLASSES[row.tone as AuditTone]">
                        <LucidIcon :name="row.icon" :size="13" />
                    </div>
                    <span class="text-main font-semibold">{{ row.evenement }}</span>
                </div>
            </template>

            <template #statut="{ value, row }">
                <TagComponent :color="row.statutColor">{{ value }}</TagComponent>
            </template>

            <template #ip="{ value }"><span class="font-mono text-[11px] text-muted">{{ value }}</span></template>
        </DataTableComponent>

        <span v-if="truncated[tab]" class="text-[11px] text-light">Affichage limité aux événements les plus récents de la période.</span>
    </main>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { NotepadTextDashed, RefreshCcw } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import TabSwitch from '../../components/common/tabs/TabSwitch.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';
import useAuthStore from '../../stores/auth';
import useWorkspaceStore from '../../stores/workspace';
import { useAppStore } from '../../stores/app-merchant';
import { SecurityService, type ActivityLog } from '../../services/security';
import { MerchantAppService, type WorkspaceAuditLog } from '../../services/merchant-app';
import { PaymentDashboardService, type PaymentEvent } from '../../services/payment';
import { errorMessage } from '../../services/api/request';
import { PAYMENT_SOURCES, PAYMENT_STATUS, formatAmount, formatDateTime, periodStart } from '../../utils/payments';
import { TONE_CLASSES, activityMeta, appActionMeta, describeActivity, personName, type AuditTone } from '../../utils/auditLabels';

type Tab = 'activity' | 'apps' | 'payments'

const authStore = useAuthStore()
const workspaceStore = useWorkspaceStore()
const appStore = useAppStore()

const tab = ref<Tab>('activity')
const loading = ref(false)
const errors = reactive<Record<Tab, string>>({ activity: '', apps: '', payments: '' })
const truncated = reactive<Record<Tab, boolean>>({ activity: false, apps: false, payments: false })
const activity = ref<ActivityLog[]>([])
const appLogs = ref<WorkspaceAuditLog[]>([])
const paymentEvents = ref<PaymentEvent[]>([])

const filters = reactive({ type: '', period: '30d' })
const PERIOD_OPTIONS = [
    { label: 'Dernières 24 h', value: '24h' },
    { label: '7 derniers jours', value: '7d' },
    { label: '30 derniers jours', value: '30d' },
]

const workspaceId = computed(() => authStore.workspace?.id ?? '')

const tabs = computed(() => [
    { value: 'activity' as const, label: 'Activité du compte' },
    { value: 'apps' as const, label: 'Applications' },
    { value: 'payments' as const, label: 'Paiements' },
])

const tableTitle = computed(() => ({ activity: 'Connexions, membres et invitations', apps: 'Modifications des applications', payments: 'Cycle de vie des paiements' })[tab.value])
const searchPlaceholder = computed(() => ({ activity: 'Rechercher un événement, un membre, une IP…', apps: 'Rechercher une application, un auteur…', payments: 'Rechercher une référence…' })[tab.value])

// ----- noms des membres (journal des applications : l'auteur n'est qu'un identifiant) -----
const memberNames = computed(() => {
    const names: Record<string, string> = {}
    const d = workspaceStore.details
    for (const a of [d?.owner, ...(d?.members.map((m) => m.account) ?? [])]) {
        if (a?.id) names[a.id] = `${a.firstname} ${a.lastname}`.trim() || a.email
    }
    return names
})
const appName = (id?: string | null) => appStore.appList.find((a) => String(a.id) === id)?.nom ?? null

// ----- lignes de tableau -----
const columns = computed<TableColumn[]>(() => ({
    activity: [
        { key: 'heure', label: 'Heure' }, { key: 'evenement', label: 'Événement' }, { key: 'auteur', label: 'Auteur' },
        { key: 'detail', label: 'Détails' }, { key: 'ip', label: 'Adresse IP' },
    ],
    apps: [
        { key: 'heure', label: 'Heure' }, { key: 'evenement', label: 'Événement' }, { key: 'application', label: 'Application' },
        { key: 'auteur', label: 'Auteur' }, { key: 'ip', label: 'Adresse IP' },
    ],
    payments: [
        { key: 'heure', label: 'Heure' }, { key: 'evenement', label: 'Événement' }, { key: 'reference', label: 'Référence' },
        { key: 'application', label: 'Application' }, { key: 'detail', label: 'Origine' }, { key: 'statut', label: 'Statut' },
    ],
}[tab.value]))

const rows = computed<Record<string, any>[]>(() => {
    if (tab.value === 'activity') {
        return activity.value.map((log) => {
            const meta = activityMeta(log.action)
            return {
                id: log.id, type: log.action, at: log.created_at, heure: formatDateTime(log.created_at),
                evenement: meta.label, icon: meta.icon, tone: meta.tone,
                auteur: personName(log.actor) ?? (log.details?.email as string | undefined) ?? '—',
                detail: describeActivity(log) || '—', ip: log.ip_address ?? '—',
            }
        })
    }
    if (tab.value === 'apps') {
        return appLogs.value.map((log) => {
            const meta = appActionMeta(log.action)
            return {
                id: log.id, type: log.action, at: log.created_at, heure: formatDateTime(log.created_at),
                evenement: meta.label, icon: meta.icon, tone: meta.tone,
                application: log.application?.name ?? appName(log.old_value?.id) ?? (log.old_value?.name as string | undefined) ?? 'Application supprimée',
                auteur: memberNames.value[log.performed_by] ?? (log.performed_type === 'ADMIN' ? 'Administrateur LupétoPay' : 'Ancien membre'),
                ip: log.ip_address ?? '—',
            }
        })
    }
    return paymentEvents.value.map((event) => {
        const to = PAYMENT_STATUS[event.to_status]
        return {
            id: event.id, type: event.to_status, at: event.created_at, heure: formatDateTime(event.created_at),
            evenement: `Paiement · ${to.label.toLowerCase()}`,
            icon: event.to_status === 'SUCCESSFUL' ? 'CircleCheck' : event.to_status === 'FAILED' ? 'CircleX' : 'ArrowLeftRight',
            tone: ({ success: 'success', error: 'error', warning: 'warning', blue: 'blue', neutral: 'neutral' } as Record<string, AuditTone>)[to.color] ?? 'neutral',
            reference: `${event.payment.merchant_reference} · ${formatAmount(event.payment.amount, event.payment.currency)}`,
            application: appName(event.payment.application_id) ?? '—',
            detail: [PAYMENT_SOURCES[event.source] ?? event.source, event.reason].filter(Boolean).join(' · '),
            statut: to.label, statutColor: to.color,
        }
    })
})

const typeOptions = computed(() => {
    const seen = new Map<string, string>()
    for (const row of rows.value) if (!seen.has(row.type)) seen.set(row.type, row.evenement)
    return [...seen.entries()].map(([value, label]) => ({ value, label }))
})

const PERIOD_MS: Record<string, number> = { '24h': 86_400_000, '7d': 7 * 86_400_000, '30d': 30 * 86_400_000 }

const filteredRows = computed(() => {
    const since = Date.now() - (PERIOD_MS[filters.period] ?? PERIOD_MS['30d'])
    return rows.value.filter((r) => (!filters.type || r.type === filters.type) && new Date(r.at).getTime() >= since)
})

// ----- chargement : les trois sources en parallèle, une erreur n'en bloque pas une autre -----
async function load() {
    if (!workspaceId.value) return
    loading.value = true
    const from = periodStart('30')
    errors.activity = errors.apps = errors.payments = ''

    const [act, apps, pay] = await Promise.allSettled([
        SecurityService.workspaceActivity(workspaceId.value, { from, page_size: 200 }),
        MerchantAppService.getWorkspaceAuditLogs(workspaceId.value, { from, page_size: 200 }),
        PaymentDashboardService.workspaceEvents(workspaceId.value, { from, limit: 500 }),
        workspaceStore.details ? Promise.resolve() : workspaceStore.loadWorkspaceDetails(workspaceId.value).catch(() => undefined),
        appStore.appList.length ? Promise.resolve() : appStore.fetchApp(workspaceId.value),
    ])

    if (act.status === 'fulfilled') { activity.value = act.value.data.items; truncated.activity = act.value.data.total > act.value.data.items.length }
    else errors.activity = errorMessage(act.reason, "Impossible de charger l'activité")
    if (apps.status === 'fulfilled') { appLogs.value = apps.value.data.items; truncated.apps = apps.value.data.total > apps.value.data.items.length }
    else errors.apps = errorMessage(apps.reason, 'Impossible de charger le journal des applications')
    if (pay.status === 'fulfilled') { paymentEvents.value = pay.value.data.items; truncated.payments = pay.value.data.truncated }
    else errors.payments = errorMessage(pay.reason, 'Impossible de charger les événements de paiement')

    loading.value = false
}

watch(tab, () => { filters.type = '' })
watch(workspaceId, load)
onMounted(load)
</script>
