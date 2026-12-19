<template>
    <div class="flex items-center justify-between gap-6 py-3 border-b border-[var(--color-border-light)] last:border-b-0">
        <div class="flex items-start gap-3 min-w-0">
            <div v-if="icon" class="w-8 h-8 shrink-0 flex items-center justify-center rounded-xs border border-default text-muted bg-[var(--color-background)]">
                <component :is="icon" :size="16" />
            </div>
            <div class="flex flex-col gap-0.5 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-xs font-semibold text-main">{{ label }}</span>
                    <slot name="badge" />
                </div>
                <span v-if="description" class="text-xs text-muted leading-relaxed">{{ description }}</span>
                <slot name="detail" />
            </div>
        </div>
        <div v-if="$slots.default" class="shrink-0 flex items-center gap-2"><slot /></div>
    </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{ label: string; description?: string; icon?: Component }>()
</script>
