<template>
    <div class="rounded-xs p-3 2xl:p-4 flex flex-col gap-2 2xl:gap-3 overflow-hidden" :class="theme.card">
        <div class="flex w-full items-start justify-between gap-2">
            <span class="text-xs 2xl:text-sm font-semibold" :class="theme.title">{{ title }}</span>
            <div class="w-7 h-7 2xl:w-9 2xl:h-9 shrink-0 flex items-center justify-center rounded-full" :class="theme.iconWrap">
                <component :is="icon" :size="14" width="14" height="14" :class="theme.icon" />
            </div>
        </div>

        <div class="flex flex-col gap-0.5">
            <span class="text-base 2xl:text-lg font-semibold" :class="theme.value">{{ value }}</span>
            <span class="text-[11px] 2xl:text-xs font-semibold" :class="theme.trend">{{ trend }}</span>
        </div>

        <div class="w-full h-8 2xl:h-14 -mx-1">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';

type CardColor = 'purple' | 'blue' | 'green' | 'red'

interface CardTheme {
    card: string
    title: string
    value: string
    trend: string
    iconWrap: string
    icon: string
}

const props = defineProps<{
    color: CardColor
    title: string
    value: string
    trend: string
    icon: Component
}>()

const themes: Record<CardColor, CardTheme> = {
    purple: {
        card: 'bg-gradient-kpi',
        title: 'text-white/90',
        value: 'text-white',
        trend: 'text-white/75',
        iconWrap: 'bg-white/90',
        icon: 'text-primary',
    },
    blue: {
        card: 'bg-gradient-blue',
        title: 'text-white/90',
        value: 'text-white',
        trend: 'text-white/75',
        iconWrap: 'bg-white/90',
        icon: 'text-blue',
    },
    green: {
        card: 'bg-white border border-[var(--color-border)]',
        title: 'text-muted',
        value: 'text-main',
        trend: 'text-success',
        iconWrap: 'bg-success-soft',
        icon: 'text-success',
    },
    red: {
        card: 'bg-white border border-[var(--color-border)]',
        title: 'text-muted',
        value: 'text-main',
        trend: 'text-error',
        iconWrap: 'bg-error-soft',
        icon: 'text-error',
    },
}

const theme = computed(() => themes[props.color])
</script>
