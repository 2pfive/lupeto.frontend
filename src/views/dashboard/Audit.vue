<template>
    <main class="p-5 w-full flex flex-col gap-8 flex-1 min-h-0 overflow-y-auto">
        <div class="flex items-center justify-between">
            <div class="flex flex-col gap-1">
                <h4 class="text-[1rem] font-extrabold text-main flex items-center gap-2">
                    <div
                        class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)]">
                        <LucidIcon name="NotepadTextDashed"></LucidIcon>
                    </div> Logs & Événements
                </h4>
                <span class="text-light text-xs font-semibold">Historique des événements techniques survenus sur votre
                    espace marchand.</span>
            </div>
        </div>

        <DataTableComponent title="Logs des événements" search-placeholder="Rechercher un événement..."
            :columns="columns" :rows="filteredRows" row-key="id" :page-size="10">
            <template #filters>
                <TableFilterSelect v-model="filters.correlationId" placeholder="Correlation ID"
                    :options="correlationOptions" />
                <TableFilterSelect v-model="filters.evenement" placeholder="Type d'événement"
                    :options="eventTypeOptions" />
                <TableFilterSelect v-model="filters.date" placeholder="Date" :options="dateOptions" />
            </template>

            <template #heure="{ value }">
                <span class="text-muted font-semibold">{{ value }}</span>
            </template>

            <template #evenement="{ row }">
                <div class="flex items-center gap-2">
                    <div class="w-7 h-7 rounded-full flex items-center justify-center shrink-0" :class="toneClasses[row.tone]">
                        <LucidIcon :name="row.icon" :size="13" />
                    </div>
                    <span class="text-main">{{ row.evenement }}</span>
                </div>
            </template>

            <template #correlationId="{ value }">
                <span class="text-light">{{ value.slice(0, 14) }}...</span>
            </template>

            <template #statut="{ value }">
                <span class="inline-flex items-center gap-1 font-semibold"
                    :class="value === 'recu' ? 'text-success' : 'text-error'">
                    <LucidIcon :name="value === 'recu' ? 'CircleCheck' : 'CircleX'" :size="13" />
                    {{ value === 'recu' ? 'Reçu' : 'Échoué' }}
                </span>
            </template>
        </DataTableComponent>
    </main>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';

const columns: TableColumn[] = [
    { key: 'heure', label: 'Heure' },
    { key: 'evenement', label: 'Événement' },
    { key: 'service', label: 'Service' },
    { key: 'correlationId', label: 'Correlation ID' },
    { key: 'statut', label: 'Statut' },
]

const eventTemplates = [
    { evenement: 'payment.created', service: 'payment-service', icon: 'Bell', tone: 'primary' },
    { evenement: 'wallet.debited', service: 'wallet-service', icon: 'WalletMinimal', tone: 'blue' },
    { evenement: 'transaction.created', service: 'transaction-service', icon: 'ArrowLeftRight', tone: 'blue' },
    { evenement: 'notification.email', service: 'notification-service', icon: 'Mail', tone: 'warning' },
    { evenement: 'webhook.sent', service: 'notification-service', icon: 'Webhook', tone: 'warning' },
    { evenement: 'sms.sent', service: 'notification-service', icon: 'MessageCircle', tone: 'warning' },
]

const days = [
    { d: 18, m: 5, y: 2024, label: '18/06/2024' },
    { d: 17, m: 5, y: 2024, label: '17/06/2024' },
    { d: 16, m: 5, y: 2024, label: '16/06/2024' },
]

function pad(value: number) {
    return value.toString().padStart(2, '0')
}

const flowCount = 16

const logRows = Array.from({ length: flowCount * eventTemplates.length }, (_, i) => {
    const flowIndex = Math.floor(i / eventTemplates.length)
    const tpl = eventTemplates[i % eventTemplates.length]
    const day = days[flowIndex % days.length]
    const date = new Date(day.y, day.m, day.d, 10, 15, 30)
    date.setSeconds(date.getSeconds() + (i % eventTemplates.length) * 2)
    const failed = flowIndex > 0 && flowIndex % 7 === 0 && i % eventTemplates.length === 4

    return {
        id: i,
        heure: `${day.label} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
        evenement: tpl.evenement,
        service: tpl.service,
        icon: tpl.icon,
        tone: tpl.tone,
        dateLabel: day.label,
        correlationId: `4df9ac52-1b21-${(1000 + flowIndex).toString(16)}-a2f0-${(9000 + flowIndex).toString(16)}`,
        statut: failed ? 'echoue' : 'recu',
    }
})

const toneClasses: Record<string, string> = {
    primary: 'bg-[var(--color-primary-soft)] text-primary',
    blue: 'bg-blue-soft text-blue',
    warning: 'bg-warning-soft text-warning',
}

const filters = reactive({ correlationId: '', evenement: '', date: '' })

const correlationOptions = [...new Set(logRows.map(row => row.correlationId))]
    .map(value => ({ value, label: `${value.slice(0, 14)}...` }))
const eventTypeOptions = eventTemplates.map(t => t.evenement)
const dateOptions = days.map(d => d.label)

const filteredRows = computed(() => logRows.filter(row => {
    if (filters.correlationId && row.correlationId !== filters.correlationId) return false
    if (filters.evenement && row.evenement !== filters.evenement) return false
    if (filters.date && row.dateLabel !== filters.date) return false
    return true
}))
</script>
