<template>
    <div class="bg-white border border-default rounded-xs p-3 flex flex-col gap-2">
        <div class="flex items-center gap-2">
            <span class="w-7 h-7 rounded-xs bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                <LucidIcon :name="icon as any" :size="14" />
            </span>
            <span class="text-xs font-bold text-main">{{ label }}</span>
        </div>
        <slot />
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../common/icon/LucidIcon.vue';

defineProps<{
    icon: string
    label: string
}>()
</script>
