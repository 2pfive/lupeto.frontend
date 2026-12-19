<template>
    <div class="bg-white flex flex-col p-5 py-3 text-xs rounded-xs border border-default cursor-pointer hover:shadow transition-shadow">
        <div class="flex items-center justify-between gap-2">
            <div class="flex flex-col gap-0.5 min-w-0">
                <span class="text-light font-semibold truncate">{{ title }}</span>
                <span class="text-lg text-main font-bold">{{ value }}</span>
            </div>
            <div class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)] shrink-0">
                <LucidIcon :name="icon as any"></LucidIcon>
            </div>
        </div>
        <div class="w-full border-t border-default pt-2 mt-2">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

defineProps<{
    title: string
    value: string | number
    icon: string
}>()
</script>
