<template>
    <VueApexCharts type="area" height="100%" width="100%" :options="options" :series="series" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ApexOptions } from 'apexcharts';
import VueApexCharts from 'vue3-apexcharts';

const props = withDefaults(defineProps<{
    data: number[]
    color: string
    strokeWidth?: number
}>(), {
    strokeWidth: 2,
})

const series = computed(() => [{ name: 'value', data: props.data }])

const options = computed<ApexOptions>(() => ({
    chart: {
        type: 'area',
        sparkline: { enabled: true },
        animations: { enabled: false },
    },
    stroke: {
        curve: 'smooth',
        width: props.strokeWidth,
    },
    fill: {
        type: 'gradient',
        gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.45,
            opacityTo: 0,
            stops: [0, 100],
        },
    },
    colors: [props.color],
    tooltip: { enabled: false },
}))
</script>
