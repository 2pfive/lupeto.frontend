<template>
    <div class="flex items-center justify-between flex-wrap gap-4">
        <div class="flex items-center gap-3">
            <div class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)] shrink-0">
                <component :is="icon" :size="18" />
            </div>
            <div class="flex flex-col gap-1">
                <h4 class="text-[1rem] font-extrabold text-main">{{ title }}</h4>
                <span v-if="subtitle" class="text-light text-xs font-semibold">{{ subtitle }}</span>
            </div>
        </div>
        <div v-if="$slots.default" class="flex items-center gap-2">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{
    icon: Component
    title: string
    subtitle?: string
}>()
</script>
