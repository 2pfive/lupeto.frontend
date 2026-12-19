<template>
    <aside class="bg-white h-full w-full flex flex-col">
        <div class="flex items-start justify-between gap-4 px-6 py-5 border-b border-default shrink-0">
            <h2 class="text-sm font-extrabold text-main truncate">{{ title }}</h2>
            <button type="button" @click="$emit('close')"
                class="shrink-0 text-light hover:text-main p-1.5 rounded-xs hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <LucidIcon name="X" :size="18" />
            </button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto p-6 scrollbar-thin-primary">
            <slot />
        </div>

        <div v-if="$slots.footer" class="shrink-0 px-6 py-4 border-t border-default">
            <slot name="footer" />
        </div>
    </aside>
</template>

<script setup lang="ts">
import useModalManager from '../../../stores/useModalManager.ts';
import LucidIcon from '../icon/LucidIcon.vue';

defineProps<{
    title: string
}>()

defineEmits<{
    close: []
}>()
</script>
