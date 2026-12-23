<template>
    <!-- Rend le texte de la documentation API : les passages entre accents graves deviennent du code -->
    <span><template v-for="(part, index) in parts" :key="index"><code v-if="index % 2" class="mk-inline-code">{{ part }}</code><template v-else>{{ part }}</template></template></span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ text: string }>()
const parts = computed(() => props.text.split('`'))
</script>

<style scoped>
.mk-inline-code {
    font-family: 'SFMono-Regular', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace;
    font-size: 0.86em;
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--mk-brand-25);
    color: var(--mk-brand);
    box-shadow: inset 0 0 0 1px var(--mk-brand-50);
    white-space: nowrap;
}
</style>
