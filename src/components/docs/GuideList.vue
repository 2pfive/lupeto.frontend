<template>
    <ul class="flex flex-col gap-1.5 max-w-3xl">
        <li v-for="(item, index) in items" :key="index" class="flex gap-2 text-xs text-muted leading-relaxed">
            <span class="w-1 h-1 rounded-full bg-primary mt-[7px] shrink-0"></span>
            <span><RichText :text="item" /></span>
        </li>
    </ul>
</template>

<script setup lang="ts">
import RichText from './RichText.vue';

defineProps<{
    items: string[]
}>()
</script>
