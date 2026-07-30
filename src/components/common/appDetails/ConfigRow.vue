<template>
    <div class="w-full text-xs flex justify-between items-center gap-3">
        <span class="text-light font-semibold shrink-0">{{ label }}</span>
        <span class="font-semibold text-main text-right truncate min-w-0">
            <slot>{{ value }}</slot>
        </span>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    label: string
    value?: string
}>()
</script>
