<template>
    <!-- Texte de la documentation : `code` et **gras** sont rendus, le reste reste du texte brut -->
    <template v-for="(part, index) in parts" :key="index"><code v-if="part.kind === 'code'" class="mk-doc-code">{{ part.text }}</code><strong v-else-if="part.kind === 'strong'" class="font-[600] text-[var(--mk-ink)]">{{ part.text }}</strong><template v-else>{{ part.text }}</template></template>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

const parts = computed(() => props.text.split(/(`[^`]*`|\*\*[^*]+\*\*)/).filter(Boolean).map((text) => {
    if (text.startsWith('`') && text.endsWith('`') && text.length > 1) return { kind: 'code', text: text.slice(1, -1) }
    if (text.startsWith('**') && text.endsWith('**')) return { kind: 'strong', text: text.slice(2, -2) }
    return { kind: 'text', text }
}))
</script>

<style scoped>
.mk-doc-code {
    font-family: 'SFMono-Regular', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace;
    font-size: 0.86em;
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--mk-brand-25);
    color: var(--mk-brand);
    box-shadow: inset 0 0 0 1px var(--mk-brand-50);
    overflow-wrap: anywhere;
}
</style>
