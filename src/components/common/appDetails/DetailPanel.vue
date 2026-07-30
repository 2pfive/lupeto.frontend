<template>
    <div class="p-4 bg-white flex flex-col justify-between gap-3 rounded-xs border border-default">
        <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-main">{{ title }}</span>
                <slot name="action" />
            </div>
            <div class="flex flex-col gap-2.5">
                <slot />
            </div>
        </div>
        <div v-if="$slots.footer" class="text-center text-xs pt-2 border-t border-default">
            <slot name="footer" />
        </div>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    title: string
}>()
</script>
