<template>
    <div class="bg-white h-full shadow-soft hover:shadow-card transition-shadow cursor-pointer flex flex-col justify-between gap-2.5 p-3 text-xs rounded-xs border border-default">
        <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2">
                <div class="w-8 h-8 flex items-center justify-center rounded-full shrink-0" :class="theme.bg">
                    <LucidIcon :name="icon as any" :size="16" :class="theme.text" />
                </div>
                <span class="text-light font-medium truncate">{{ title }}</span>
            </div>
            <span class="text-[15px] leading-none text-main font-bold">{{ value }}</span>
        </div>
        <div>
            <slot>
                <span class="text-light font-semibold">—</span>
            </slot>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

type KpiColor = 'primary' | 'violet' | 'blue' | 'success' | 'warning'

const props = withDefaults(defineProps<{
    title: string
    value: string
    icon: string
    color?: KpiColor
}>(), {
    color: 'primary',
})

const themes: Record<KpiColor, { bg: string; text: string }> = {
    primary: { bg: 'bg-gradient-brand', text: 'text-white' },
    violet: { bg: 'bg-gradient-kpi', text: 'text-white' },
    blue: { bg: 'bg-gradient-blue', text: 'text-white' },
    success: { bg: 'bg-gradient-green', text: 'text-white' },
    warning: { bg: 'bg-gradient-orange', text: 'text-white' },
}

const theme = computed(() => themes[props.color])
</script>
