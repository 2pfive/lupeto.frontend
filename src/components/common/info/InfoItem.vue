<template>
    <div class="flex items-center gap-2 text-xs">
        <span class="text-light shrink-0">
            <slot name="icon">
                <LucidIcon v-if="icon" :name="icon as any" :size="18" />
            </slot>
        </span>
        <div class="flex flex-col gap-0.5 min-w-0">
            <span class="text-light text-[10px] font-medium whitespace-nowrap">{{ label }}</span>
            <span class="text-main font-semibold truncate">
                <slot name="value">{{ value }}</slot>
            </span>
        </div>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

defineProps<{
    label: string
    value?: string
    icon?: string
}>()
</script>
