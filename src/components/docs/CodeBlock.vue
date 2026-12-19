<template>
    <div class="rounded-xs overflow-hidden border border-white/10 bg-sidebar">
        <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10">
            <div v-if="tabs?.length" class="flex items-center gap-1">
                <button v-for="tab in tabs" :key="tab.value" type="button" @click="$emit('update:tab', tab.value)"
                    class="text-[10px] font-semibold px-2.5 py-1 rounded-xs cursor-pointer transition-colors"
                    :class="tab.value === activeTab ? 'bg-white/15 text-white' : 'text-light hover:text-white'">
                    {{ tab.label }}
                </button>
            </div>
            <span v-else class="text-[10px] font-semibold text-light">{{ label }}</span>
            <button type="button" @click="copy"
                class="flex items-center gap-1.5 text-[10px] font-semibold text-light hover:text-white cursor-pointer">
                <component :is="copied ? Check : Copy" :size="12" :class="copied ? 'text-success' : ''" />
                {{ failed ? 'Copie impossible' : copied ? 'Copié' : 'Copier' }}
            </button>
        </div>
        <pre class="p-3 text-[11px] leading-relaxed font-mono text-white/90 overflow-x-auto scrollbar-thin-primary"><code>{{ code }}</code></pre>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Check, Copy } from 'lucide-vue-next';
import { copyText } from '../../utils/clipboard';

const props = defineProps<{
    code: string
    label?: string
    tabs?: { label: string; value: string }[]
    activeTab?: string
}>()

defineEmits<{ 'update:tab': [value: string] }>()

const copied = ref(false)
const failed = ref(false)

async function copy() {
    const ok = await copyText(props.code)
    copied.value = ok
    failed.value = !ok
    setTimeout(() => { copied.value = false; failed.value = false }, 1500)
}
</script>
