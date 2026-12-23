<template>
    <!-- URLs de retour d'une application : succès, annulation, échec (types réels du dashboard) -->
    <div ref="rootRef" class="mk-redirect-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="400" align="center">
            <div class="absolute top-[48px] left-[40px] w-[480px] rounded-[8px] bg-white mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between border-b border-[var(--mk-border-soft)] px-5 py-4">
                    <div>
                        <p class="text-[14px] font-[500] text-[var(--mk-ink)]">URLs de redirection</p>
                        <p class="mt-0.5 text-[12px] text-[var(--mk-muted)]">Boutique Mwinda · Sandbox</p>
                    </div>
                    <span class="rounded-[4px] bg-[var(--mk-brand)] px-3 py-1.5 text-[12px] font-[500] text-white">Enregistrer</span>
                </div>
                <ul class="px-5 py-2">
                    <li v-for="(row, index) in ROWS" :key="row.type"
                        class="flex items-center gap-3 border-b border-[var(--mk-border-soft)] py-3.5 transition-colors duration-500 last:border-0"
                        :class="index === current ? 'bg-[var(--mk-brand-25)] -mx-5 px-5' : ''">
                        <span class="w-[92px] shrink-0 rounded-full px-2 py-0.5 text-center text-[11.5px] font-[500]" :class="row.tone">{{ row.label }}</span>
                        <span class="mk-mono truncate text-[12.5px] text-[var(--mk-ink)]">{{ row.url }}</span>
                    </li>
                </ul>
            </div>
            <div class="absolute top-[300px] left-[230px] w-[290px] rounded-[6px] bg-[var(--mk-dark)] px-4 py-3 mk-shadow">
                <p class="text-[11px] text-[var(--mk-dark-muted)]">Journal d’audit</p>
                <p class="mt-1 text-[12.5px] text-white">URLs de redirection mises à jour</p>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MkStage from '../ui/MkStage.vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const ROWS = [
    { type: 'succes', label: 'Succès', url: 'https://boutique-mwinda.cg/paiement/succes', tone: 'bg-[#e8f7ee] text-[#16803c]' },
    { type: 'annulation', label: 'Annulation', url: 'https://boutique-mwinda.cg/paiement/annulation', tone: 'bg-[#f1f0f7] text-[#6d6a8f]' },
    { type: 'echec', label: 'Échec', url: 'https://boutique-mwinda.cg/paiement/echec', tone: 'bg-[#fdecec] text-[#c42b2b]' },
]

const rootRef = ref<HTMLElement | null>(null)
const current = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

onMounted(() => {
    if (!rootRef.value || prefersReducedMotion()) return
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (visible) timer = setInterval(() => (current.value = (current.value + 1) % ROWS.length), 2200)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-redirect-bg {
    background:
        radial-gradient(70% 80% at 10% 100%, rgba(236, 72, 153, 0.14), transparent 70%),
        radial-gradient(70% 80% at 100% 0%, rgba(86, 42, 230, 0.16), transparent 70%),
        var(--mk-bg-soft);
}
</style>
