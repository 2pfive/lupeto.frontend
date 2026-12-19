<template>
    <p class="text-xs text-muted leading-relaxed max-w-3xl"><RichText :text="text" /></p>
</template>

<script setup lang="ts">
import RichText from './RichText.vue';

defineProps<{
    text: string
}>()
</script>
