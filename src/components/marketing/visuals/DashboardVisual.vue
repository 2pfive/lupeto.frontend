<template>
    <!-- Maquette du tableau de bord LupétoPay (données d'illustration) avec deux bulles de code réelles -->
    <div ref="rootRef" class="relative h-full">
        <MkStage :width="1180" :height="560" align="center">
            <div class="absolute top-[56px] left-[200px] w-[780px]">
                <BrowserFrame url="lupetopay.com/dashboard">
                    <div class="flex h-[470px]">
                        <aside class="w-[160px] shrink-0 bg-[#1b1452] px-4 pt-5 text-[11.5px]">
                            <MkLogo :size="15" dark />
                            <ul class="mt-6 flex flex-col gap-1">
                                <li v-for="item in NAV" :key="item" class="rounded-[5px] px-2 py-1.5"
                                    :class="item === 'Tableau de bord' ? 'bg-white/10 text-white' : 'text-[#a9a3d9]'">{{ item }}</li>
                            </ul>
                        </aside>
                        <div class="min-w-0 flex-1 px-6 pt-5 text-[11.5px]">
                            <p class="text-[var(--mk-brand)]">Bonjour, Boutique Mwinda</p>
                            <div class="mt-4 grid grid-cols-3 gap-3">
                                <div v-for="kpi in kpis" :key="kpi.label" class="rounded-[6px] p-3 ring-1 ring-[var(--mk-border-soft)]">
                                    <p class="text-[10.5px] text-[var(--mk-muted)]">{{ kpi.label }}</p>
                                    <p class="mt-1 text-[16px] font-[500] tracking-[-0.01em] text-[var(--mk-ink)]">{{ kpi.value }}</p>
                                </div>
                            </div>
                            <div class="mt-3 rounded-[6px] p-3 ring-1 ring-[var(--mk-border-soft)]">
                                <p class="text-[10.5px] text-[var(--mk-muted)]">Volume encaissé, 7 derniers jours</p>
                                <svg class="mt-2 h-[92px] w-full" viewBox="0 0 560 92" preserveAspectRatio="none" aria-hidden="true">
                                    <defs>
                                        <linearGradient id="mk-dash-area" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0" stop-color="#562ae6" stop-opacity="0.22" />
                                            <stop offset="1" stop-color="#562ae6" stop-opacity="0" />
                                        </linearGradient>
                                    </defs>
                                    <path :d="`${LINE} L560,92 L0,92 Z`" fill="url(#mk-dash-area)" :style="{ opacity: drawn }" />
                                    <path :d="LINE" fill="none" stroke="#562ae6" stroke-width="2.2" pathLength="1" stroke-dasharray="1"
                                        :style="{ strokeDashoffset: 1 - drawn }" vector-effect="non-scaling-stroke" />
                                </svg>
                            </div>
                            <table class="mt-3 w-full text-left">
                                <thead>
                                    <tr class="text-[10px] text-[var(--mk-muted)]">
                                        <th class="pb-1.5 font-[500]">Référence</th><th class="pb-1.5 font-[500]">Montant</th><th class="pb-1.5 font-[500]">Payeur</th><th class="pb-1.5 text-right font-[500]">Statut</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="row in rows" :key="row.ref" class="border-t border-[var(--mk-border-soft)]">
                                        <td class="mk-mono py-[7px] text-[10.5px] text-[var(--mk-ink)]">{{ row.ref }}</td>
                                        <td class="text-[var(--mk-ink)]">{{ row.amount }}</td>
                                        <td class="mk-mono text-[10.5px] text-[var(--mk-muted)]">{{ row.payer }}</td>
                                        <td class="text-right"><StatusPill :status="row.status" /></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </BrowserFrame>
            </div>

            <div class="absolute top-[330px] left-[40px] w-[330px] rounded-[8px] bg-white mk-shadow ring-1 ring-black/5">
                <div class="px-4 pt-3.5 pb-3">
                    <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Lister les paiements</p>
                    <p class="mt-0.5 text-[11px] leading-[1.4] text-[var(--mk-muted)]">Filtrez par statut, page par page, depuis votre serveur.</p>
                </div>
                <p class="mk-mono border-t border-[var(--mk-border-soft)] px-4 py-3 text-[11px] text-[var(--mk-ink)]">
                    <span class="text-[var(--mk-brand)]">GET</span> /payment/collections?status=SUCCESSFUL
                </p>
            </div>
            <div class="absolute top-[120px] left-[840px] w-[310px] rounded-[8px] bg-white mk-shadow ring-1 ring-black/5">
                <div class="px-4 pt-3.5 pb-3">
                    <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Webhook reçu</p>
                    <p class="mt-0.5 text-[11px] leading-[1.4] text-[var(--mk-muted)]">La commande est marquée payée automatiquement.</p>
                </div>
                <p class="mk-mono border-t border-[var(--mk-border-soft)] px-4 py-3 text-[11px] text-[var(--mk-ink)]">
                    LupetoPay-Event: <span class="text-[var(--mk-brand)]">payment.completed</span>
                </p>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import MkStage from '../ui/MkStage.vue'
import BrowserFrame from '../ui/BrowserFrame.vue'
import MkLogo from '../ui/MkLogo.vue'
import StatusPill from '../ui/StatusPill.vue'
import { progress, useCycle } from '../motion'
import type { PaymentStatus } from '../types'

const NAV = ['Tableau de bord', 'Transactions', 'Applications', 'Webhooks', 'Équipe', 'Paramètres']
const LINE = 'M0,70 C40,66 70,52 100,56 S160,40 190,46 S250,62 280,50 S340,22 370,28 S430,44 460,30 S520,10 560,14'

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 10_000, 9_000)

const drawn = computed(() => progress(t.value, 300, 2_300))
const fresh = computed(() => t.value >= 4_000)

const kpis = computed(() => [
    { label: 'Volume du jour', value: fresh.value ? '1 286 500 FCFA' : '1 274 000 FCFA' },
    { label: 'Taux de succès', value: '96,4 %' },
    { label: 'Paiements', value: fresh.value ? '129' : '128' },
])

const rows = computed<{ ref: string, amount: string, payer: string, status: PaymentStatus }[]>(() => [
    { ref: 'CMD-1043', amount: '12 500 FCFA', payer: '+242 06 ••• •• 31', status: t.value < 2_500 ? 'PENDING' : t.value < 4_000 ? 'PROCESSING' : 'SUCCESSFUL' },
    { ref: 'CMD-1042', amount: '25 000 FCFA', payer: '+242 06 ••• •• 56', status: 'SUCCESSFUL' },
    { ref: 'CMD-1041', amount: '7 500 FCFA', payer: '+242 06 ••• •• 09', status: 'EXPIRED' },
    { ref: 'CMD-1040', amount: '40 000 FCFA', payer: '+242 06 ••• •• 77', status: 'SUCCESSFUL' },
])
</script>
