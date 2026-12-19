<template>
    <a :href="href" target="_blank" rel="noopener" :aria-label="`${title}, ${kind.label}, ouvrir dans un nouvel onglet`"
        class="group flex items-center gap-2.5 pl-2 pr-3.5 py-2 bg-white border border-default rounded-xs transition-colors hover:border-[var(--color-primary)]">
        <span class="w-8 h-8 shrink-0 rounded-xs flex items-center justify-center" :class="kind.tone">
            <component :is="kind.icon" :size="16" />
        </span>
        <span class="flex flex-col min-w-0">
            <span class="text-xs font-semibold text-main leading-tight">{{ title }}</span>
            <span class="text-[10px] text-light leading-tight">{{ [kind.label, size].filter(Boolean).join(' · ') }}</span>
        </span>
        <ExternalLink :size="12" class="shrink-0 text-light opacity-0 group-hover:opacity-100 transition-opacity" />
    </a>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ExternalLink } from 'lucide-vue-next';
import { fileKind, formatFileSize } from '../../utils/files';

const props = defineProps<{
    href: string
    mimetype?: string
    bytes?: number
    title: string
}>()

const kind = computed(() => fileKind(props.mimetype))
const size = computed(() => formatFileSize(props.bytes))
</script>
