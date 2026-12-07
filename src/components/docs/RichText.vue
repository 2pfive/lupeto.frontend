<template>
    <template v-for="(part, index) in parts" :key="index">
        <code v-if="part.code" class="font-mono text-[0.92em] text-primary">{{ part.text }}</code>
        <template v-else>{{ part.text }}</template>
    </template>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/** Texte brut dont les segments entre `accents graves` sont rendus en code. */
const props = defineProps<{
    text: string
}>()

const parts = computed(() => props.text.split('`').map((text, index) => ({ text, code: index % 2 === 1 })))
</script>
