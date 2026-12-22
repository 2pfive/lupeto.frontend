<template>
    <!-- Plusieurs applications marchandes dans un même espace : reçu d'un paiement + liste des applications -->
    <div ref="rootRef" class="relative h-full">
        <div class="mk-stripes pointer-events-none absolute inset-y-0 left-0 w-[46%]" aria-hidden="true"></div>
        <div class="mk-stripes mk-stripes--right pointer-events-none absolute top-0 right-0 h-[46%] w-[58%]" aria-hidden="true"></div>
        <MkStage :width="1180" :height="420">
            <!-- Fenêtre « Applications » -->
            <div class="absolute top-[24px] left-[360px] w-[790px]">
                <BrowserFrame url="lupetopay.com/dashboard/app-marchandes">
                    <div class="flex h-[400px]">
                        <aside class="w-[170px] shrink-0 border-r border-[var(--mk-border-soft)] px-4 pt-5 text-[11.5px]">
                            <MkLogo :size="16" />
                            <ul class="mt-6 flex flex-col gap-1">
                                <li v-for="item in NAV" :key="item" class="rounded-[5px] px-2 py-1.5"
                                    :class="item === 'Applications' ? 'bg-[var(--mk-brand-50)] font-[500] text-[var(--mk-brand)]' : 'text-[var(--mk-muted)]'">{{ item }}</li>
                            </ul>
                        </aside>
                        <div class="min-w-0 flex-1 px-6 pt-5">
                            <div class="flex items-center justify-between">
                                <p class="text-[14px] font-[500] text-[var(--mk-ink)]">Applications</p>
                                <span class="rounded-[5px] bg-[var(--mk-brand)] px-2.5 py-1 text-[11px] font-[500] text-white">+ Nouvelle application</span>
                            </div>
                            <table class="mt-4 w-full text-left text-[11.5px]">
                                <thead>
                                    <tr class="text-[10.5px] text-[var(--mk-muted)]">
                                        <th class="pb-2 font-[500]">Application</th>
                                        <th class="pb-2 font-[500]">Environnement</th>
                                        <th class="pb-2 font-[500]">Pays</th>
                                        <th class="pb-2 font-[500]">Webhook</th>
                                        <th class="pb-2 text-right font-[500]">Paiements du jour</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(app, index) in APPS" :key="app.name" class="border-t border-[var(--mk-border-soft)] transition-colors duration-500"
                                        :class="index === highlighted ? 'bg-[var(--mk-brand-25)]' : ''">
                                        <td class="py-[9px]">
                                            <span class="flex items-center gap-2 text-[var(--mk-ink)]">
                                                <span class="flex h-5 w-5 items-center justify-center rounded-[4px] text-[9px] font-[700] text-white" :style="{ background: app.color }">{{ app.name[0] }}</span>
                                                {{ app.name }}
                                            </span>
                                        </td>
                                        <td>
                                            <span class="rounded-[4px] px-1.5 py-px text-[10.5px]"
                                                :class="app.env === 'Production' ? 'bg-[#e8f7ee] text-[#16803c]' : 'bg-[#fff3e6] text-[#b45a09]'">{{ app.env }}</span>
                                        </td>
                                        <td class="text-[var(--mk-text)]">{{ app.country }}</td>
                                        <td class="text-[var(--mk-text)]">{{ app.webhook ? 'Configuré' : '—' }}</td>
                                        <td class="mk-mono text-right text-[var(--mk-ink)]">{{ counts[index] }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </BrowserFrame>
            </div>

            <!-- Reçu d'un paiement, au premier plan -->
            <div class="absolute top-[78px] left-[40px] w-[340px] rounded-[10px] bg-white p-5 mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center gap-2.5">
                    <span class="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f7ee] text-[var(--mk-green)]"><Check :size="16" :stroke-width="2.6" /></span>
                    <span class="leading-[1.3]">
                        <span class="block text-[13px] font-[500] text-[var(--mk-ink)]">Paiement réussi</span>
                        <span class="text-[11px] text-[var(--mk-muted)]">Boutique Mwinda · Production</span>
                    </span>
                </div>
                <dl class="mt-5 flex flex-col text-[11.5px]">
                    <div v-for="row in RECEIPT" :key="row[0]" class="flex justify-between border-t border-[var(--mk-border-soft)] py-2.5">
                        <dt class="text-[var(--mk-muted)]">{{ row[0] }}</dt>
                        <dd class="text-[var(--mk-ink)]" :class="row[2] ? 'mk-mono text-[11px]' : ''">{{ row[1] }}</dd>
                    </div>
                    <div class="flex justify-between border-t border-[var(--mk-border)] pt-3 text-[13px] font-[600]">
                        <dt class="text-[var(--mk-ink)]">Montant</dt><dd class="text-[var(--mk-ink)]">25 000 FCFA</dd>
                    </div>
                </dl>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import BrowserFrame from '../ui/BrowserFrame.vue'
import MkLogo from '../ui/MkLogo.vue'
import { useCycle } from '../motion'

const NAV = ['Tableau de bord', 'Transactions', 'Applications', 'Webhooks', 'Équipe', 'Journal d’audit']

// Données d'illustration (maquette d'interface)
const APPS = [
    { name: 'Boutique Mwinda', env: 'Production', country: 'Congo', webhook: true, color: '#562ae6', base: 128 },
    { name: 'Mwinda Livraison', env: 'Production', country: 'Congo', webhook: true, color: '#ec4899', base: 64 },
    { name: 'École Les Palmiers', env: 'Production', country: 'Congo', webhook: false, color: '#0ea5e9', base: 21 },
    { name: 'Mwinda Recharge', env: 'Sandbox', country: 'Congo', webhook: true, color: '#f59e0b', base: 9 },
    { name: 'Boutique Mwinda Gabon', env: 'Sandbox', country: 'Gabon', webhook: false, color: '#16a34a', base: 3 },
]

const RECEIPT: [string, string, boolean?][] = [
    ['Référence', 'CMD-1042', true],
    ['Opérateur', 'MTN MoMo'],
    ['Payeur', '+242 06 ••• •• 56', true],
    ['Statut', 'SUCCESSFUL', true],
]

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 12_000, 6_000)

// Les compteurs avancent doucement, une ligne à la fois
const highlighted = computed(() => Math.floor(t.value / 2_400) % APPS.length)
const counts = computed(() => APPS.map((app, index) => app.base + Math.floor((t.value / 12_000) * (APPS.length - index) * 3)))
</script>

<style scoped>
.mk-stripes {
    background:
        repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0 2px, transparent 2px 9px),
        linear-gradient(135deg, #f9a8d4 0%, #c084fc 45%, #818cf8 100%);
    -webkit-mask-image: linear-gradient(90deg, #000 30%, transparent);
    mask-image: linear-gradient(90deg, #000 30%, transparent);
    opacity: 0.55;
}

.mk-stripes--right {
    -webkit-mask-image: linear-gradient(270deg, #000 20%, transparent), linear-gradient(180deg, #000 30%, transparent);
    mask-image: linear-gradient(270deg, #000 20%, transparent);
    opacity: 0.4;
}
</style>
