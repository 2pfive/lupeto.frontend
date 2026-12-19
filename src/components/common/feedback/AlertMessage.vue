<template>
    <div class="flex items-start gap-2 rounded-xs px-3 py-2.5 text-[11px] font-medium" :class="theme.box">
        <component :is="theme.icon" :size="14" class="shrink-0 mt-0.5" />
        <span class="flex-1 min-w-0"><slot /></span>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-vue-next';

type Tone = 'error' | 'success' | 'warning' | 'info'

const props = withDefaults(defineProps<{
    tone?: Tone
}>(), {
    tone: 'error',
})

const themes = {
    error: { box: 'bg-error-soft text-error', icon: CircleX },
    success: { box: 'bg-[var(--color-success-soft)] text-[var(--color-success-strong)]', icon: CircleCheck },
    warning: { box: 'bg-warning-soft text-[var(--color-warning-strong)]', icon: TriangleAlert },
    info: { box: 'bg-[var(--color-primary-soft)] text-primary', icon: Info },
}

const theme = computed(() => themes[props.tone])
</script>
