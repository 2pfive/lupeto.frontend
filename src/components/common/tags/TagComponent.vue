<template>
    <span class="inline-flex items-center w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold" :class="theme">
        <slot />
    </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type TagColor = 'success' | 'error' | 'warning' | 'primary' | 'blue' | 'neutral'

const props = withDefaults(defineProps<{
    color?: TagColor
}>(), {
    color: 'neutral'
})

const themes: Record<TagColor, string> = {
    success: 'bg-[var(--color-success-soft)] text-[var(--color-success-strong)]',
    error: 'bg-error-soft text-error',
    warning: 'bg-warning-soft text-warning',
    primary: 'bg-[var(--color-primary-soft)] text-primary',
    blue: 'bg-blue-soft text-blue',
    neutral: 'bg-[var(--color-border-light)] text-muted',
}

const theme = computed(() => themes[props.color])
</script>
