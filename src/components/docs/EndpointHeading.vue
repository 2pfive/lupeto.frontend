<template>
    <div class="flex items-center gap-2.5 flex-wrap border border-default rounded-xs bg-[var(--color-background)] px-3 py-2">
        <MethodBadge :method="endpoint.method" />
        <span class="font-mono text-sm font-bold text-main break-all">{{ endpoint.path }}</span>
        <TagComponent :color="endpoint.authenticated ? 'primary' : 'neutral'">
            {{ endpoint.authenticated ? 'Token requis' : 'Sans token' }}
        </TagComponent>
    </div>
</template>

<script setup lang="ts">
import TagComponent from '../common/tags/TagComponent.vue';
import MethodBadge from './MethodBadge.vue';
import type { DocEndpoint } from '../../data/apiDocs';

defineProps<{
    endpoint: DocEndpoint
}>()
</script>
