<template>
    <p class="max-w-[720px] text-[16px] leading-[1.65] text-[var(--mk-text)]"><DocText :text="text" /></p>
</template>

<script setup lang="ts">
import DocText from './DocText.vue'
defineProps<{ text: string }>()
</script>
