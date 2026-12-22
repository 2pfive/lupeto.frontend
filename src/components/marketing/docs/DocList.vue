<template>
    <ul class="flex max-w-[720px] flex-col gap-2.5">
        <li v-for="(item, index) in items" :key="index" class="flex gap-3 text-[15.5px] leading-[1.6] text-[var(--mk-text)]">
            <span class="mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--mk-brand)]" aria-hidden="true"></span>
            <span><DocText :text="item" /></span>
        </li>
    </ul>
</template>

<script setup lang="ts">
import DocText from './DocText.vue'
defineProps<{ items: string[] }>()
</script>
