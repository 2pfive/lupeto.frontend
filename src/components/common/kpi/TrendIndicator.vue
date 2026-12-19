<template>
    <div class="flex items-center gap-1 text-[11px] font-semibold" :class="tone === 'success' ? 'text-success' : 'text-error'">
        <LucidIcon :name="direction === 'up' ? 'TrendingUp' : 'TrendingDown'" :size="11" />
        {{ value }}
        <span class="text-light font-medium">vs mois dernier</span>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

withDefaults(defineProps<{
    direction: 'up' | 'down'
    value: string
    tone?: 'success' | 'error'
}>(), {
    tone: 'success',
})
</script>
