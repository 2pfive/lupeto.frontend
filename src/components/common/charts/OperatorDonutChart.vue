<template>
    <div class="flex items-center gap-6 w-full">
        <div class="shrink-0 w-36 h-36">
            <VueApexCharts type="donut" height="100%" width="100%" :options="options" :series="series" />
        </div>
        <ul class="flex flex-col gap-3 flex-1 min-w-0">
            <li v-for="item in legend" :key="item.label" class="flex items-center gap-2 text-xs">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ background: item.color }"></span>
                <span class="text-muted font-medium flex-1 truncate">{{ item.label }}</span>
                <span class="text-main font-bold relative -left-10">{{ item.value }}%</span>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import VueApexCharts from 'vue3-apexcharts';

const legend = [
    { label: 'MTN MoMo', value: 55, color: '#FBBF24' },
    { label: 'Orange Money', value: 15, color: '#F59E0B' },
    { label: 'Airtel Money', value: 25, color: '#EF4444' },
    { label: 'Moov Money', value: 5, color: '#22C55E' },
]

const series = legend.map(item => item.value)

const options = {
    chart: { type: 'donut' },
    labels: legend.map(item => item.label),
    colors: legend.map(item => item.color),
    dataLabels: { enabled: false },
    legend: { show: false },
    stroke: { width: 2, colors: ['#FFFFFF'] },
    plotOptions: {
        pie: {
            donut: {
                size: '72%',
                labels: {
                    show: true,
                    name: {
                        show: true,
                        offsetY: 18,
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#9da7b6',
                    },
                    value: {
                        show: true,
                        offsetY: -8,
                        fontSize: '18px',
                        fontWeight: 700,
                        color: '#0F172A',
                        formatter: () => '8.5M',
                    },
                    total: {
                        show: true,
                        showAlways: true,
                        label: 'FCFA',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#9da7b6',
                        formatter: () => '8.5M',
                    },
                },
            },
        },
    },
    tooltip: {
        y: { formatter: (val: number) => `${val}%` },
    },
}
</script>
