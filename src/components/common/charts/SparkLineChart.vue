<script setup lang="ts">
import { computed } from "vue"
import VChart from "vue-echarts"
import { use } from "echarts/core"
import { CanvasRenderer } from "echarts/renderers"
import { LineChart } from "echarts/charts"
import { GridComponent } from "echarts/components"

// Enregistrer les modules ECharts nécessaires
use([CanvasRenderer, LineChart, GridComponent])

const props = defineProps<{
    data: number[]
}>()

const option = computed(() => ({

    animationDuration: 1200,

    grid: {
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        show: false // Désactive explicitement toute bordure de grille
    },

    xAxis: {
        type: "category",
        show: false,
        boundaryGap: false,
        data: props.data.map((_, i) => i),
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false } // Désactive les lignes verticales
    },

    yAxis: {
        type: "value",
        show: false,
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false } // Désactive les lignes horizontales (qui s'affichaient en noir/gris)
    },

    series: [{

        data: props.data,

        type: "line",

        smooth: true,

        symbol: "none",

        lineStyle: {
            color: "#23C48E", // Vert émeraude de la marque
            width: 3
        }

    }]

}))
</script>

<template>

    <VChart :option="option" autoresize class="h-20 w-full" />

</template>