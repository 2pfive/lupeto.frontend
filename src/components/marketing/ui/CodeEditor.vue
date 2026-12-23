<template>
    <!-- Éditeur de code : onglets par langage, frappe animée à l'apparition, bouton copier -->
    <div ref="rootRef" class="mk-editor flex h-full flex-col overflow-hidden rounded-[6px]">
        <div class="flex items-center gap-1 border-b border-white/10 pr-2 pl-3">
            <div class="flex gap-0.5 overflow-x-auto" role="tablist" aria-label="Langage">
                <button v-for="sample in CODE_SAMPLES" :key="sample.id" type="button" role="tab" :aria-selected="sample.id === current.id"
                    class="relative px-2.5 py-3 text-[13px] whitespace-nowrap transition-colors"
                    :class="sample.id === current.id ? 'text-white' : 'text-[#8f89c4] hover:text-[#d4d0f0]'" @click="select(sample.id)">
                    {{ sample.label }}
                    <span v-if="sample.id === current.id" class="absolute inset-x-2.5 bottom-0 h-px bg-[var(--mk-brand-300)]"></span>
                </button>
            </div>
            <button type="button" class="ml-auto flex items-center gap-1.5 rounded-[4px] px-2 py-1 text-[12px] text-[#8f89c4] transition-colors hover:text-white"
                @click="copy">
                <component :is="copied ? Check : Copy" :size="13" />
                {{ copied ? 'Copié' : 'Copier' }}
            </button>
        </div>
        <div class="flex min-h-0 flex-1 overflow-auto py-4 text-[12.5px] leading-[1.75]">
            <ol class="mk-mono pr-4 pl-4 text-right text-[#4d4785] select-none" aria-hidden="true">
                <li v-for="line in lineCount" :key="line">{{ line }}</li>
            </ol>
            <pre class="mk-mono pr-6 text-[#e7e3ff]" :aria-label="`Exemple ${current.label}`"><code v-html="html"></code><span v-if="typing" class="mk-cursor" aria-hidden="true"></span></pre>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, Copy } from 'lucide-vue-next'
import { CODE_SAMPLES, highlight } from '../codeSamples'
import { onceVisible, prefersReducedMotion } from '../reveal'

const emit = defineEmits<{ typed: [] }>()

const rootRef = ref<HTMLElement | null>(null)
const currentId = ref(CODE_SAMPLES[0].id)
const current = computed(() => CODE_SAMPLES.find((s) => s.id === currentId.value) ?? CODE_SAMPLES[0])
const shown = ref(0)
const typing = ref(false)
const copied = ref(false)

const html = computed(() => highlight(current.value.code.slice(0, shown.value)))
const lineCount = computed(() => current.value.code.split('\n').length)

let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

function type() {
    clearInterval(timer)
    if (prefersReducedMotion()) {
        shown.value = current.value.code.length
        emit('typed')
        return
    }
    shown.value = 0
    typing.value = true
    timer = setInterval(() => {
        shown.value = Math.min(current.value.code.length, shown.value + 4)
        if (shown.value >= current.value.code.length) {
            clearInterval(timer)
            typing.value = false
            emit('typed')
        }
    }, 16)
}

function select(id: string) {
    currentId.value = id
    clearInterval(timer)
    typing.value = false
    shown.value = current.value.code.length
}

async function copy() {
    try {
        await navigator.clipboard.writeText(current.value.code)
        copied.value = true
        setTimeout(() => (copied.value = false), 1800)
    } catch {
        copied.value = false
    }
}

onMounted(() => {
    if (rootRef.value) stop = onceVisible(rootRef.value, type, 0.35)
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-editor {
    background: #15104a;
    box-shadow: inset 0 0 0 1px rgba(169, 145, 247, 0.16);
}

.mk-editor :deep(.tk-comment) { color: #6f69a8; font-style: italic; }
.mk-editor :deep(.tk-string) { color: #86efac; }
.mk-editor :deep(.tk-keyword) { color: #c4b5fd; }
.mk-editor :deep(.tk-variable) { color: #fbbf24; }
.mk-editor :deep(.tk-number) { color: #f9a8d4; }
.mk-editor :deep(.tk-function) { color: #93c5fd; }

.mk-cursor {
    display: inline-block;
    width: 7px;
    height: 15px;
    margin-left: 1px;
    vertical-align: -3px;
    background: var(--mk-brand-300);
    animation: mk-cursor 1s steps(1) infinite;
}

@keyframes mk-cursor {
    50% { opacity: 0; }
}
</style>
