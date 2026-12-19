<template>
    <div class="flex flex-col items-center text-center gap-3 py-6">
        <span class="w-12 h-12 rounded-full flex items-center justify-center" :class="theme">
            <component :is="icon" :size="20" />
        </span>
        <h1 class="text-lg font-extrabold text-main">{{ title }}</h1>
        <p v-if="message" class="text-xs text-muted leading-relaxed max-w-sm">{{ message }}</p>
        <div v-if="$slots.default" class="pt-2">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue';

type Tone = 'success' | 'error' | 'neutral'

const props = withDefaults(defineProps<{
    icon: Component
    title: string
    message?: string
    tone?: Tone
}>(), {
    tone: 'neutral',
})

const themes: Record<Tone, string> = {
    success: 'bg-[var(--color-success-soft)] text-[var(--color-success-strong)]',
    error: 'bg-error-soft text-error',
    neutral: 'bg-[var(--color-primary-soft)] text-primary',
}

const theme = computed(() => themes[props.tone])
</script>
