<template>
    <span class="inline-flex items-center w-fit rounded-full px-2.5 py-1 text-xs font-semibold" :class="theme">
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
    success: 'bg-success-soft text-success',
    error: 'bg-error-soft text-error',
    warning: 'bg-warning-soft text-warning',
    primary: 'bg-surface-alt text-primary',
    blue: 'bg-blue-soft text-blue',
    neutral: 'bg-[var(--color-border-light)] text-muted',
}

const theme = computed(() => themes[props.color])
</script>
