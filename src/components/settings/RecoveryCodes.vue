<template>
    <div class="flex flex-col gap-3">
        <ul class="grid grid-cols-2 gap-2 p-4 rounded-xs border border-default bg-[var(--color-background)]" aria-label="Codes de secours">
            <li v-for="code in codes" :key="code" class="font-mono text-xs font-semibold text-main tracking-wide">{{ code }}</li>
        </ul>
        <div class="flex items-center gap-2">
            <button type="button" @click="copy"
                class="flex items-center gap-2 text-xs font-semibold text-main border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <component :is="copied ? Check : Copy" :size="14" /> {{ copied ? 'Copié' : 'Copier' }}
            </button>
            <button type="button" @click="download"
                class="flex items-center gap-2 text-xs font-semibold text-main border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <Download :size="14" /> Télécharger
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Check, Copy, Download } from 'lucide-vue-next';
import { copyText } from '../../utils/clipboard';

const props = defineProps<{ codes: string[] }>()
const copied = ref(false)

async function copy() {
    copied.value = await copyText(props.codes.join('\n'))
    if (copied.value) setTimeout(() => (copied.value = false), 2000)
}

function download() {
    const blob = new Blob([`Codes de secours LupétoPay\nChaque code ne peut être utilisé qu'une seule fois.\n\n${props.codes.join('\n')}\n`], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'lupetopay-codes-de-secours.txt'
    link.click()
    URL.revokeObjectURL(url)
}
</script>
