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
            <li v-if="!legend.length" class="text-light font-semibold text-center py-3">Aucune transaction</li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ApexOptions } from 'apexcharts';
import VueApexCharts from 'vue3-apexcharts';

const props = defineProps<{
    legend: { label: string; value: number; color: string }[]
    centerValue: string
    centerLabel: string
}>()

const series = computed(() => props.legend.length ? props.legend.map(item => item.value) : [1])

const options = computed<ApexOptions>(() => ({
    chart: { type: 'donut' },
    labels: props.legend.length ? props.legend.map(item => item.label) : ['Aucune donnée'],
    colors: props.legend.length ? props.legend.map(item => item.color) : ['#E5E7EB'],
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
                        formatter: () => props.centerLabel,
                    },
                    value: {
                        show: true,
                        offsetY: -8,
                        fontSize: '18px',
                        fontWeight: 700,
                        color: '#0F172A',
                        formatter: () => props.centerValue,
                    },
                    total: {
                        show: true,
                        showAlways: true,
                        label: props.centerLabel,
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#9da7b6',
                        formatter: () => props.centerValue,
                    },
                },
            },
        },
    },
    tooltip: {
        y: { formatter: (val: number) => `${val}%` },
    },
}))
</script>
