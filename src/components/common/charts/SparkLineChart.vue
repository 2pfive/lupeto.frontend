<script setup lang="ts">
import { computed } from "vue"
import VChart from "vue-echarts"

const props = defineProps<{
    data: number[]
}>()

const option = computed(() => ({

    animationDuration: 1200,

    grid: {
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
    },

    xAxis: {
        type: "category",
        show: false,
        boundaryGap: false,
        data: props.data.map((_, i) => i)
    },

    yAxis: {
        type: "value",
        show: false,
        scale: true
    },

    series: [{

        data: props.data,

        type: "line",

        smooth: true,

        symbol: "none",

        lineStyle: {
            color: "#23C48E",
            width: 3
        }

    }]

}))
</script>

<template>

    <VChart :option="option" autoresize class="h-20 w-full" />

</template>