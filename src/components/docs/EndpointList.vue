<template>
    <ul class="flex flex-col gap-1">
        <li v-for="endpoint in endpoints" :key="endpoint.id">
            <button type="button" @click="$emit('select', endpoint.id)"
                class="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xs text-left cursor-pointer transition-colors"
                :class="endpoint.id === selectedId ? 'bg-[var(--color-primary-soft)]' : 'hover:bg-[var(--color-surface-hover)]'">
                <MethodBadge :method="endpoint.method" />
                <div class="flex flex-col min-w-0">
                    <span class="text-[11px] font-bold font-mono text-main truncate">{{ endpoint.path }}</span>
                    <span class="text-[10px] text-light truncate">{{ endpoint.title }}</span>
                </div>
            </button>
        </li>
    </ul>
</template>

<script setup lang="ts">
import MethodBadge from './MethodBadge.vue';
import type { DocEndpoint } from '../../data/apiDocs';

defineProps<{
    endpoints: DocEndpoint[]
    selectedId: string
}>()

defineEmits<{ select: [id: string] }>()
</script>
