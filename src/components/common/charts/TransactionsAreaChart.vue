<template>
    <div class="w-full h-full">
        <VueApexCharts type="area" height="100%" width="100%" :options="options" :series="series" />
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ApexOptions } from 'apexcharts';
import VueApexCharts from 'vue3-apexcharts';

const props = defineProps<{
    categories: string[]
    data: number[]
}>()

const series = computed(() => [{ name: 'Transactions', data: props.data }])

const options = computed<ApexOptions>(() => ({
    chart: {
        type: 'area',
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: 'inherit',
    },
    dataLabels: { enabled: false },
    stroke: {
        curve: 'smooth',
        width: 1.5,
    },
    fill: {
        type: 'gradient',
        gradient: {
            shadeIntensity: 4,
            opacityFrom: 0.55,
            opacityTo: 0.10,
            stops: [0, 90, 100],
        },
    },
    colors: ['#562AE6'],
    markers: {
        size: 0,
        hover: { size: 6 },
        strokeColors: '#FFFFFF',
        strokeWidth: 2,
    },
    grid: {
        strokeDashArray: 4,
        borderColor: '#E5E7EB',
        xaxis: { lines: { show: false } },
        yaxis: { lines: { show: true } },
        padding: { left: 8, right: 8, top: 0, bottom: 0 },
    },
    xaxis: {
        categories: props.categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
            style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 },
        },
    },
    yaxis: {
        min: 0,
        labels: {
            formatter: (val: number) => `${Math.round(val)}`,
            style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 },
        },
    },
    tooltip: {
        y: {
            formatter: (val: number) => `${val.toLocaleString('fr-FR')} transaction${val > 1 ? 's' : ''}`,
        },
    },
}))
</script>
