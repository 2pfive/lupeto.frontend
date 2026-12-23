<template>
    <!-- Sandbox : numéros de test réels, cycle des statuts, puis prérequis de la production -->
    <div ref="rootRef" class="mk-sandbox-bg relative h-full">
        <MkStage :width="400" :height="470" align="center">
            <div class="absolute inset-x-[24px] top-[8px] rounded-[8px] bg-white p-4 mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between">
                    <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Environnement</p>
                    <div class="relative grid grid-cols-2 rounded-[6px] bg-[var(--mk-bg-soft)] p-0.5 text-[11px] ring-1 ring-[var(--mk-border-soft)]">
                        <span class="absolute inset-y-0.5 w-[calc(50%-2px)] rounded-[5px] bg-white shadow-sm ring-1 ring-[var(--mk-border)] transition-transform duration-500"
                            :style="{ transform: production ? 'translateX(calc(100% + 2px))' : 'translateX(2px)' }" style="left: 0"></span>
                        <span class="relative px-3 py-1 text-center transition-colors" :class="production ? 'text-[var(--mk-muted)]' : 'text-[var(--mk-ink)]'">Sandbox</span>
                        <span class="relative px-3 py-1 text-center transition-colors" :class="production ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-muted)]'">Production</span>
                    </div>
                </div>
                <p class="mt-4 text-[11px] text-[var(--mk-muted)]">Numéros de test</p>
                <ul class="mt-2 flex flex-col gap-1.5">
                    <li v-for="(number, index) in SANDBOX_NUMBERS" :key="number.msisdn"
                        class="flex items-center gap-2 rounded-[6px] px-2.5 py-2 text-[11px] ring-1 transition-colors duration-300"
                        :class="index === current ? 'bg-[var(--mk-brand-25)] ring-[var(--mk-brand-200)]' : 'ring-[var(--mk-border-soft)]'">
                        <span class="mk-mono flex-1 text-[var(--mk-ink)]">{{ number.msisdn }}</span>
                        <span class="text-[var(--mk-muted)]">{{ number.result.split(' ')[0] === 'SUCCESSFUL' ? 'Réussite' : 'Échec' }}</span>
                    </li>
                </ul>
                <div class="mt-4 flex items-center justify-between border-t border-[var(--mk-border-soft)] pt-3">
                    <span class="text-[11px] text-[var(--mk-muted)]">Résultat</span>
                    <StatusPill :status="status" />
                </div>
            </div>

            <div class="absolute inset-x-[24px] top-[282px] rounded-[8px] bg-white p-4 mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Avant la production</p>
                <ul class="mt-3 flex flex-col gap-2.5 text-[11.5px]">
                    <li v-for="(item, index) in PREREQUISITES" :key="item" class="flex items-center gap-2.5">
                        <span class="flex h-[18px] w-[18px] items-center justify-center rounded-full transition-colors duration-300"
                            :class="index < checked ? 'bg-[var(--mk-green)] text-white' : 'ring-1 ring-[var(--mk-border)] text-transparent'">
                            <Check :size="11" :stroke-width="3" />
                        </span>
                        <span :class="index < checked ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-muted)]'">{{ item }}</span>
                    </li>
                </ul>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import StatusPill from '../ui/StatusPill.vue'
import { SANDBOX_NUMBERS } from '../../../data/apiDocs'
import { useCycle } from '../motion'
import type { PaymentStatus } from '../types'

// Conditions réelles du passage en production (app-merchant-service, assertCanSwitchToProduction)
const PREREQUISITES = ['Dossier KYC validé', 'Demande marchande validée', 'Au moins une adresse IP autorisée']

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 12_000, 11_000)

// Deux essais : le numéro de réussite, puis celui d'échec
const current = computed(() => (t.value < 4_500 ? 0 : 1))
const status = computed<PaymentStatus>(() => {
    const local = current.value === 0 ? t.value : t.value - 4_500
    if (local < 1_200) return 'PENDING'
    if (local < 2_800) return 'PROCESSING'
    return current.value === 0 ? 'SUCCESSFUL' : 'FAILED'
})
const checked = computed(() => Math.max(0, Math.min(PREREQUISITES.length, Math.floor((t.value - 8_000) / 700) + 1)))
const production = computed(() => t.value >= 10_400)
</script>

<style scoped>
.mk-sandbox-bg {
    background: linear-gradient(180deg, #fff 0%, #fff 28%, #ffe9dc 58%, #ffb38a 80%, #f472b6 100%);
}
</style>
