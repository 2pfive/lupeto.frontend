<template>
    <!-- Vérification du marchand : étapes réelles du KYC et statut des pièces -->
    <div ref="rootRef" class="mk-kyc-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="440" align="center">
            <div class="absolute top-[36px] left-[36px] w-[488px] rounded-[8px] bg-white p-5 mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Vérification KYC</p>
                <ol class="mt-5 grid grid-cols-4 gap-2" aria-label="Étapes">
                    <li v-for="(step, index) in KYC_STEPS" :key="step.value" class="relative">
                        <span v-if="index < KYC_STEPS.length - 1" class="absolute top-[11px] left-[26px] right-[-6px] h-px transition-colors duration-500"
                            :class="index < current ? 'bg-[var(--mk-brand)]' : 'bg-[var(--mk-border)]'"></span>
                        <span class="relative flex h-6 w-6 items-center justify-center rounded-full text-[11px] transition-colors duration-500"
                            :class="index < current ? 'bg-[var(--mk-green)] text-white' : index === current ? 'bg-[var(--mk-brand)] text-white' : 'bg-white text-[var(--mk-quiet)] ring-1 ring-[var(--mk-border)]'">
                            <Check v-if="index < current" :size="12" :stroke-width="2.5" /><template v-else>{{ index + 1 }}</template>
                        </span>
                        <p class="mt-2 text-[11px] leading-[1.35]" :class="index <= current ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-muted)]'">{{ step.label }}</p>
                    </li>
                </ol>
                <ul class="mt-6 border-t border-[var(--mk-border-soft)] pt-2">
                    <li v-for="doc in DOCS" :key="doc.name" class="flex items-center gap-3 py-2.5">
                        <FileText :size="15" class="shrink-0 text-[var(--mk-quiet)]" />
                        <span class="flex-1 text-[12.5px] text-[var(--mk-ink)]">{{ doc.name }}</span>
                        <span class="rounded-full px-2 py-0.5 text-[11px] transition-colors duration-500" :class="docTone(doc)">{{ docLabel(doc) }}</span>
                    </li>
                </ul>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, FileText } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { KYC_STEPS } from '../../../utils/kyc'
import { prefersReducedMotion, watchVisibility } from '../reveal'

// Pièces de la politique « KYC Entreprise » (seed du partner-service)
const DOCS = [
    { name: 'Registre de commerce (RCCM)', approvedAt: 1 },
    { name: 'Statuts juridiques', approvedAt: 2 },
    { name: 'Justificatif de siège social', approvedAt: 3 },
]

const rootRef = ref<HTMLElement | null>(null)
const current = ref(1)
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

// Libellés réels des pièces (SUBMISSION_STATUS)
const docLabel = (doc: { approvedAt: number }) => (current.value > doc.approvedAt ? 'Approuvé' : current.value === 0 ? 'À fournir' : 'Soumis')
const docTone = (doc: { approvedAt: number }) =>
    current.value > doc.approvedAt ? 'bg-[#e8f7ee] text-[#16803c]' : current.value === 0 ? 'bg-[#f1f0f7] text-[#6d6a8f]' : 'bg-[#eef3ff] text-[#2f5fd0]'

onMounted(() => {
    if (!rootRef.value) return
    if (prefersReducedMotion()) {
        current.value = KYC_STEPS.length
        return
    }
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (visible) timer = setInterval(() => (current.value = (current.value + 1) % (KYC_STEPS.length + 1)), 1800)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-kyc-bg {
    background:
        radial-gradient(70% 80% at 0% 100%, rgba(59, 130, 246, 0.13), transparent 70%),
        radial-gradient(60% 70% at 100% 0%, rgba(86, 42, 230, 0.13), transparent 70%),
        var(--mk-bg-soft);
}
</style>
