<script setup lang="ts">
import {
    createChart,
    LineSeries,
    type LineData,
} from "lightweight-charts";
import { onMounted, ref } from "vue";

const props = defineProps<{
    data: LineData[];
}>();

const container = ref<HTMLDivElement | null>(null);

onMounted(() => {

    if (!container.value) return;

    const chart = createChart(container.value, {

        autoSize: true,

        layout: {
            background: {
                color: "transparent",
            },
            textColor: "transparent",
        },

        grid: {
            vertLines: {
                visible: false,
            },
            horzLines: {
                visible: false,
            },
        },

        leftPriceScale: {
            visible: false,
        },

        rightPriceScale: {
            visible: false,
        },

        timeScale: {
            visible: false,
            borderVisible: false,
        },

        crosshair: {
            vertLine: {
                visible: false,
            },
            horzLine: {
                visible: false,
            },
        },

        handleScroll: false,
        handleScale: false,
    });

    const series = chart.addSeries(LineSeries, {

        color: "#23C48E",

        lineWidth: 3,

        lastValueVisible: false,

        priceLineVisible: false,

        crosshairMarkerVisible: false,

    });

    series.setData(props.data);

    chart.timeScale().fitContent();
});
</script>

<template>
    <div
        ref="container"
        class="w-full h-20"
    />
</template>