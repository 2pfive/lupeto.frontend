<template>
    <!-- Champ JSON coloré : la zone de saisie, au texte transparent, est posée exactement sur le texte coloré.
         Les deux calques doivent garder les mêmes police, interligne et règles de retour à la ligne. -->
    <div
        class="grid px-3 py-2.5 rounded-xs border border-default bg-white focus-within:border-[var(--color-primary)] transition-colors">
        <pre aria-hidden="true" class="json-layer pointer-events-none text-main" :style="{ minHeight: `${rows * 1.25}rem` }"><span v-for="(token, index) in tokens" :key="index" :class="token.type && `json-${token.type}`">{{ token.text }}</span>{{ '\n' }}</pre>
        <textarea :value="modelValue" @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
            :aria-label="label" spellcheck="false" autocapitalize="off" autocomplete="off"
            class="json-layer text-transparent caret-[var(--color-text)] outline-none bg-transparent resize-none overflow-hidden" />
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { tokenizeJson } from '../../../utils/jsonTokens'

const props = withDefaults(defineProps<{
    modelValue: string
    label?: string
    rows?: number
}>(), {
    rows: 3,
})

defineEmits<{ 'update:modelValue': [value: string] }>()

const tokens = computed(() => tokenizeJson(props.modelValue))
</script>

<style scoped>
.json-layer {
    grid-area: 1 / 1;
    min-width: 0;
    margin: 0;
    padding: 0;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    line-height: 1.25rem;
    letter-spacing: normal;
    tab-size: 2;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.json-key { color: #a31515; }
.json-string { color: #0451a5; }
.json-number { color: #098658; }
.json-literal { color: #0000ff; }

/* repère vertical au début de chaque niveau d'indentation ; le padding couvre l'interligne sans décaler le texte */
.json-indent {
    padding-block: 0.25rem;
    background: linear-gradient(to right, var(--color-border) 1px, transparent 1px) no-repeat;
}
</style>
