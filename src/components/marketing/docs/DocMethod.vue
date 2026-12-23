<template>
    <span class="mk-mono inline-flex shrink-0 items-center rounded-[4px] px-1.5 py-[2px] text-[11px] font-[700] tracking-[0.02em]"
        :class="method === 'POST' ? 'bg-[#e8f7ee] text-[#16803c]' : 'bg-[#eef3ff] text-[#2f5fd0]'">{{ method }}</span>
</template>

<script setup lang="ts">
import type { HttpMethod } from '../../../data/apiDocs'
defineProps<{ method: HttpMethod }>()
</script>
