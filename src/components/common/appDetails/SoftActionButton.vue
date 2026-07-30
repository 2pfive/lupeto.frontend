<template>
    <button type="button"
        class="flex items-center justify-center gap-2 text-xs font-semibold rounded-xs px-3 py-2.5 cursor-pointer transition-opacity hover:opacity-80"
        :class="theme">
        <LucidIcon :name="icon as any" :size="14" />
        <slot />
    </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

type Tone = 'primary' | 'warning' | 'error'

const props = withDefaults(defineProps<{
    icon: string
    tone?: Tone
}>(), {
    tone: 'primary',
})

const themes: Record<Tone, string> = {
    primary: 'bg-[var(--color-primary-soft)] text-primary',
    warning: 'bg-warning-soft text-warning',
    error: 'bg-error-soft text-error',
}

const theme = computed(() => themes[props.tone])
</script>
