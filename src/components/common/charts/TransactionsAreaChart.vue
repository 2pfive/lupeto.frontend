<template>
    <div class="w-full h-full">
        <VueApexCharts type="area" height="100%" width="100%" :options="options" :series="series" />
    </div>
</template>

<script setup lang="ts">
import VueApexCharts from 'vue3-apexcharts';

const categories = ['12 Juin', '13 Juin', '14 Juin', '15 Juin', '16 Juin', '17 Juin', '18 Juin']
const data = [1850, 1600, 200, 2150, 2900, 3650, 3200]

const series = [{ name: 'Transactions', data }]

const options = {
    chart: {
        type: 'area',
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: 'inherit',
    },
    dataLabels: { enabled: false },
    stroke: {
        curve: 'smooth',
        width: 2.5,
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
        categories,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
            style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 },
        },
    },
    yaxis: {
        min: 0,
        max: 4000,
        tickAmount: 4,
        labels: {
            formatter: (val: number) => `${val / 1000}k`,
            style: { colors: '#9da7b6', fontSize: '11px', fontWeight: 600 },
        },
    },
    tooltip: {
        y: {
            formatter: (val: number) => `${val.toLocaleString('fr-FR')} transactions`,
        },
    },
}
</script>
