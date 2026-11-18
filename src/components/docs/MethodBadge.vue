<template>
    <span class="inline-flex justify-center w-11 shrink-0 rounded-xs py-0.5 text-[9px] font-extrabold text-white"
        :class="method === 'POST' ? 'bg-success' : 'bg-blue-500'">
        {{ method }}
    </span>
</template>

<script setup lang="ts">
import type { HttpMethod } from '../../data/apiDocs';

defineProps<{
    method: HttpMethod
}>()
</script>
