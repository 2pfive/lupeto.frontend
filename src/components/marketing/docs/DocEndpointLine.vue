<template>
    <div class="flex max-w-full flex-wrap items-center gap-2.5 rounded-[6px] border border-[var(--mk-border)] bg-[var(--mk-bg-soft)] px-3.5 py-2.5">
        <DocMethod :method="endpoint.method" />
        <span class="mk-mono min-w-0 text-[14px] break-all text-[var(--mk-ink)]">{{ endpoint.path }}</span>
        <span class="ml-auto rounded-full px-2.5 py-0.5 text-[12px] font-[500]"
            :class="endpoint.authenticated ? 'bg-[var(--mk-brand-50)] text-[var(--mk-brand)]' : 'bg-white text-[var(--mk-muted)] ring-1 ring-[var(--mk-border)]'">
            {{ endpoint.authenticated ? 'Token requis' : 'Sans token' }}
        </span>
    </div>
</template>

<script setup lang="ts">
import DocMethod from './DocMethod.vue'
import type { DocEndpoint } from '../../../data/apiDocs'
defineProps<{ endpoint: DocEndpoint }>()
</script>
