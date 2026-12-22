<template>
    <!-- Bloc de code sombre : onglets facultatifs, coloration minimale, bouton copier -->
    <div class="mk-doc-codeblock max-w-full overflow-hidden rounded-[6px] bg-[var(--mk-dark)] ring-1 ring-[var(--mk-dark-border)]">
        <div class="flex min-h-[42px] items-center gap-2 border-b border-white/10 pr-2 pl-4">
            <div v-if="tabs?.length" class="-ml-2 flex gap-0.5 overflow-x-auto" role="tablist" :aria-label="label ?? 'Langage'">
                <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="tab.value === activeTab"
                    class="relative px-2.5 py-3 text-[13px] whitespace-nowrap transition-colors"
                    :class="tab.value === activeTab ? 'text-white' : 'text-[var(--mk-dark-muted)] hover:text-[#d4d0f0]'"
                    @click="$emit('update:activeTab', tab.value)">
                    {{ tab.label }}
                    <span v-if="tab.value === activeTab" class="absolute inset-x-2.5 bottom-0 h-px bg-[var(--mk-brand-300)]"></span>
                </button>
            </div>
            <span v-else class="mk-mono text-[12px] text-[var(--mk-dark-muted)]">{{ label }}</span>
            <button type="button" class="ml-auto flex items-center gap-1.5 rounded-[4px] px-2 py-1 text-[12px] text-[var(--mk-dark-muted)] transition-colors hover:text-white"
                @click="copy">
                <component :is="copied ? Check : Copy" :size="13" aria-hidden="true" />
                {{ failed ? 'Copie impossible' : copied ? 'Copié' : 'Copier' }}
            </button>
        </div>
        <pre class="mk-mono overflow-x-auto p-4 text-[12.5px] leading-[1.75] text-[#e7e3ff]"><code v-html="html"></code></pre>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Copy } from 'lucide-vue-next'
import { highlight } from '../codeSamples'
import { copyText } from '../../../utils/clipboard'

const props = defineProps<{
    code: string
    label?: string
    tabs?: { label: string, value: string }[]
    activeTab?: string
}>()

defineEmits<{ 'update:activeTab': [value: string] }>()

const html = computed(() => highlight(props.code))
const copied = ref(false)
const failed = ref(false)

async function copy() {
    const ok = await copyText(props.code)
    copied.value = ok
    failed.value = !ok
    setTimeout(() => { copied.value = false; failed.value = false }, 1800)
}
</script>

<style scoped>
.mk-doc-codeblock :deep(.tk-comment) { color: #6f69a8; font-style: italic; }
.mk-doc-codeblock :deep(.tk-string) { color: #86efac; }
.mk-doc-codeblock :deep(.tk-keyword) { color: #c4b5fd; }
.mk-doc-codeblock :deep(.tk-variable) { color: #fbbf24; }
.mk-doc-codeblock :deep(.tk-number) { color: #f9a8d4; }
.mk-doc-codeblock :deep(.tk-function) { color: #93c5fd; }
</style>
