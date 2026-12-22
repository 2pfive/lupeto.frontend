<template>
    <!-- Schéma d'intégration : vos systèmes, LupétoPay au centre, opérateurs, tableau de bord et environnements -->
    <div class="mk-dots relative">
        <MkStage :width="1100" :height="450" align="center">
            <svg class="absolute inset-0" width="1100" height="450" fill="none" aria-hidden="true">
                <g class="mk-flow" stroke="#7c6cf0" stroke-width="1.5" stroke-dasharray="3 5">
                    <path d="M430 84 V135" />
                    <path d="M430 165 V200 Q430 210 440 210 H502" />
                    <path d="M690 84 V135" />
                    <path d="M690 165 V200 Q690 210 680 210 H598" />
                    <path d="M502 252 H362" />
                    <path d="M240 252 H210" />
                    <path d="M598 252 H725" />
                    <path d="M875 252 H920" />
                    <path d="M550 276 V315" />
                    <path d="M535 345 V372 Q535 382 525 382 H505 Q495 382 495 392 V396" />
                    <path d="M565 345 V372 Q565 382 575 382 H595 Q605 382 605 392 V396" />
                </g>
            </svg>

            <!-- Vos systèmes -->
            <div class="absolute top-[40px] left-[300px] flex h-[44px] w-[500px] items-center justify-between gap-2 rounded-[6px] bg-[#1b1452] px-2 ring-1 ring-white/10">
                <span v-for="system in SYSTEMS" :key="system" class="flex h-[30px] flex-1 items-center justify-center rounded-[4px] bg-[#241c66] text-[13px] text-white">{{ system }}</span>
            </div>

            <Chip class="top-[135px] left-[375px] w-[110px]">API REST</Chip>
            <Chip class="top-[135px] left-[615px] w-[150px]">Webhooks signés</Chip>

            <!-- LupétoPay -->
            <div class="mk-hub absolute top-[180px] left-[502px] flex h-[96px] w-[96px] flex-col items-center justify-center gap-1 rounded-[8px] text-white">
                <svg width="30" height="26" viewBox="0 0 44 36" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2 13h6M1 18h7M2 23h6" />
                    <rect x="11" y="2" width="15" height="32" rx="4.5" transform="skewX(-5) translate(2 0)" />
                    <path d="M18.5 27V9.5M14.5 13.5l4-4.5 4 4.5" />
                    <path d="M30 13.5h6.5a5.5 5.5 0 0 1 0 11H30.5M33 10.5l-3 3 3 3" />
                </svg>
                <span class="text-[12px] font-[650] tracking-[-0.02em]">LupétoPay</span>
            </div>

            <Chip class="top-[237px] left-[240px] w-[122px]">Opérateurs</Chip>
            <div class="absolute top-[212px] left-[90px] flex w-[120px] flex-col gap-2 rounded-[6px] bg-[#1b1452] p-2 ring-1 ring-white/10">
                <span class="flex h-[32px] items-center justify-center gap-1.5 rounded-[4px] bg-white text-[12px] font-[600] text-[#1d1d1b]">
                    <span class="rounded-[3px] bg-[#ffcb05] px-1 text-[9px] font-[800]">MTN</span> MoMo
                </span>
                <span class="flex h-[32px] items-center justify-center rounded-[4px] border border-dashed border-white/25 text-[11.5px] text-[#a9a3d9]">Airtel · bientôt</span>
            </div>

            <Chip class="top-[237px] left-[725px] w-[150px]">Tableau de bord</Chip>
            <div class="absolute top-[222px] left-[920px] flex h-[60px] w-[60px] items-center justify-center rounded-[6px] bg-[#1b1452] text-[#c4b5fd] ring-1 ring-white/10">
                <LayoutDashboard :size="24" :stroke-width="1.6" />
            </div>

            <Chip class="top-[315px] left-[480px] w-[140px]">Environnements</Chip>
            <span class="absolute top-[396px] left-[455px] flex h-[34px] w-[80px] items-center justify-center rounded-[4px] bg-[#241c66] text-[12.5px] text-white ring-1 ring-white/10">Sandbox</span>
            <span class="absolute top-[396px] left-[565px] flex h-[34px] w-[80px] items-center justify-center rounded-[4px] bg-[#241c66] text-[12.5px] text-white ring-1 ring-white/10">Production</span>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from 'vue'
import { LayoutDashboard } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'

const SYSTEMS = ['Votre site', 'Votre application', 'Votre serveur']

const Chip = defineComponent({
    setup(_, { slots }) {
        return () => h('span', { class: 'absolute flex h-[30px] items-center justify-center rounded-[4px] bg-[var(--mk-brand)] text-[13px] font-[500] text-white shadow-[0_0_0_4px_rgba(86,42,230,0.18)]' }, slots.default?.())
    },
})
</script>

<style scoped>
.mk-dots {
    background-image: radial-gradient(rgba(169, 145, 247, 0.16) 1px, transparent 1px);
    background-size: 14px 14px;
}

.mk-hub {
    background: linear-gradient(140deg, #8b5cf6, #562ae6 55%, #3b2bb8);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15), 0 20px 50px -10px rgba(86, 42, 230, 0.7);
}

.mk-flow path {
    animation: mk-flow 1.2s linear infinite;
}

@keyframes mk-flow {
    to {
        stroke-dashoffset: -16;
    }
}
</style>
