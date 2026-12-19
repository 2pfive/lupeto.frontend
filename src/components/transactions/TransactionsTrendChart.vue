<template>
    <section class="bg-white border border-default rounded-xs p-4 flex flex-col gap-3" aria-labelledby="trend-title">
        <header class="flex items-start justify-between gap-4 flex-wrap">
            <div class="flex flex-col gap-0.5">
                <h2 id="trend-title" class="text-sm font-bold text-main">Évolution des transactions</h2>
                <p class="text-xs text-muted">
                    {{ mode === 'count' ? 'Nombre de paiements par' : 'Montant encaissé par' }}
                    {{ series.granularity === 'day' ? 'jour' : 'mois' }}
                    <template v-if="mode === 'amount'"> · en {{ series.currency }}</template>
                </p>
            </div>
            <div role="tablist" aria-label="Type de graphique" class="flex p-0.5 rounded-xs bg-[var(--color-background)]">
                <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="mode === tab.value"
                    @click="mode = tab.value"
                    class="px-3 py-1.5 text-xs font-semibold rounded-xs cursor-pointer transition-colors"
                    :class="mode === tab.value ? 'bg-white text-main shadow-sm' : 'text-muted hover:text-main'">
                    {{ tab.label }}
                </button>
            </div>
        </header>

        <div v-if="loading && !payments.length" class="h-[260px] rounded-xs bg-[var(--color-border-light)] animate-pulse" aria-busy="true"></div>
        <div v-else-if="!payments.length" class="h-[260px] flex flex-col items-center justify-center gap-1 text-center">
            <p class="text-sm font-semibold text-main">Aucune transaction sur cette période</p>
            <p class="text-xs text-muted">Le graphique apparaîtra dès les premiers paiements.</p>
        </div>
        <VueApexCharts v-else type="bar" height="260" width="100%" :options="options" :series="chartSeries" />
    </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import VueApexCharts from 'vue3-apexcharts';
import type { ApexOptions } from 'apexcharts';
import type { Payment } from '../../services/payment';
import { buildPaymentSeries } from '../../utils/paymentSeries';
import { formatAmount } from '../../utils/payments';

const props = defineProps<{ payments: Payment[]; period: string; loading?: boolean }>()

const tabs = [
    { value: 'count', label: 'Nombre' },
    { value: 'amount', label: 'Montant' },
] as const

const mode = ref<'count' | 'amount'>('count')
const series = computed(() => buildPaymentSeries(props.payments, props.period))

const chartSeries = computed(() => mode.value === 'count'
    ? [
        { name: 'Réussies', data: series.value.successful },
        { name: 'Échouées ou expirées', data: series.value.failed },
        { name: 'En cours', data: series.value.inProgress },
    ]
    : [{ name: 'Montant encaissé', data: series.value.amounts }])

const COLORS = { count: ['#22C55E', '#EF4444', '#C4B5FD'], amount: ['#562AE6'] }

const options = computed<ApexOptions>(() => ({
    chart: { type: 'bar', stacked: mode.value === 'count', toolbar: { show: false }, zoom: { enabled: false }, fontFamily: 'inherit', animations: { speed: 250 } },
    colors: COLORS[mode.value],
    plotOptions: { bar: { columnWidth: series.value.labels.length > 45 ? '85%' : '55%', borderRadius: 3, borderRadiusApplication: 'end' } },
    dataLabels: { enabled: false },
    stroke: { show: false },
    legend: { show: mode.value === 'count', position: 'top', horizontalAlign: 'right', fontSize: '12px', markers: { size: 6, shape: 'circle' as const } },
    grid: { strokeDashArray: 4, borderColor: '#E5E7EB', xaxis: { lines: { show: false } }, padding: { left: 8, right: 8, top: 0, bottom: 0 } },
    xaxis: {
        categories: series.value.labels,
        axisBorder: { show: false },
        axisTicks: { show: false },
        // beaucoup de jours : on n'affiche qu'une étiquette sur quelques-unes
        tickAmount: Math.min(series.value.labels.length, 10),
        labels: { rotate: 0, hideOverlappingLabels: true, style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 } },
    },
    yaxis: {
        min: 0,
        forceNiceScale: true,
        labels: {
            style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 },
            formatter: (value: number) => mode.value === 'count'
                ? String(Math.round(value))
                : new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(value),
        },
    },
    tooltip: {
        shared: true,
        intersect: false,
        y: { formatter: (value: number) => mode.value === 'count' ? `${value} transaction${value > 1 ? 's' : ''}` : formatAmount(value, series.value.currency) },
    },
    noData: { text: 'Aucune donnée' },
}))
</script>
