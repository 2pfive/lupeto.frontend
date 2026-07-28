<template>
    <div class="rounded-xs p-4 flex flex-col gap-3 overflow-hidden" :class="theme.card">
        <div class="flex w-full items-start justify-between gap-2">
            <span class="text-sm font-semibold" :class="theme.title">{{ title }}</span>
            <div class="w-9 h-9 shrink-0 flex items-center justify-center rounded-full" :class="theme.iconWrap">
                <component :is="icon" :size="16" width="16" height="16" :class="theme.icon" />
            </div>
        </div>

        <div class="flex flex-col gap-0.5">
            <span class="text-lg font-semibold" :class="theme.value">{{ value }}</span>
            <span class="text-xs font-semibold" :class="theme.trend">{{ trend }}</span>
        </div>

        <div class="w-full h-14 -mx-1">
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
