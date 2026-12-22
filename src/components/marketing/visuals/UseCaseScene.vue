<template>
    <!-- Scène d'un cas d'usage : fond dégradé et maquettes d'interface (données d'illustration) -->
    <div class="mk-scene relative h-full overflow-hidden" :class="`mk-scene--${kind}`">
        <MkStage :width="1200" :height="500" align="center">
            <!-- E-commerce : boutique en ligne -->
            <template v-if="kind === 'e-commerce'">
                <div class="absolute top-[44px] left-[120px] w-[700px]">
                    <BrowserFrame url="boutique-mwinda.cg">
                        <div class="grid h-[400px] grid-cols-[1fr_230px]">
                            <div class="px-6 pt-5">
                                <p class="text-[13px] font-[650] tracking-[0.08em] text-[var(--mk-ink)]">MWINDA</p>
                                <div class="mt-5 grid grid-cols-3 gap-3">
                                    <div v-for="product in PRODUCTS" :key="product.name" class="rounded-[6px] ring-1 ring-[var(--mk-border-soft)]">
                                        <div class="h-[120px] rounded-t-[6px]" :style="{ background: product.pattern }"></div>
                                        <div class="p-2.5 text-[11px]">
                                            <p class="text-[var(--mk-ink)]">{{ product.name }}</p>
                                            <p class="text-[var(--mk-muted)]">{{ product.price }}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="border-l border-[var(--mk-border-soft)] bg-[var(--mk-bg-soft)] px-5 pt-5 text-[11.5px]">
                                <p class="font-[500] text-[var(--mk-ink)]">Panier</p>
                                <p class="mt-4 flex justify-between"><span class="text-[var(--mk-muted)]">Pagne wax × 1</span><span>25 000 FCFA</span></p>
                                <p class="mt-2 flex justify-between"><span class="text-[var(--mk-muted)]">Livraison</span><span>Offerte</span></p>
                                <p class="mt-3 flex justify-between border-t border-[var(--mk-border)] pt-3 font-[600] text-[var(--mk-ink)]"><span>Total</span><span>25 000 FCFA</span></p>
                                <span class="mt-5 flex h-9 items-center justify-center gap-2 rounded-[6px] bg-[var(--mk-brand)] text-[12px] font-[600] text-white">
                                    <span class="rounded-[3px] bg-[#ffcb05] px-1 text-[9px] font-[800] text-[#1d1d1b]">MTN</span> Payer avec MoMo
                                </span>
                            </div>
                        </div>
                    </BrowserFrame>
                </div>
                <EventCard class="absolute top-[150px] left-[760px]" event="payment.completed" text="Commande CMD-1042 payée : 25 000 FCFA" />
                <EventCard class="absolute top-[300px] left-[860px]" event="Expédition" text="La commande part en préparation" muted />
            </template>

            <!-- Applications mobiles -->
            <template v-else-if="kind === 'applications-mobiles'">
                <div class="absolute top-[36px] left-[330px] -rotate-[4deg]">
                    <PhoneFrame :width="230" :height="460">
                        <div class="h-full bg-white px-4 pt-11 text-[11.5px]">
                            <p class="text-[15px] font-[600] text-[var(--mk-ink)]">Mama Ngudi</p>
                            <p class="text-[var(--mk-muted)]">Restaurant · Poto-Poto</p>
                            <div class="mt-4 flex flex-col gap-2">
                                <div v-for="dish in DISHES" :key="dish[0]" class="flex items-center justify-between rounded-[8px] bg-[var(--mk-bg-soft)] px-3 py-2.5">
                                    <span class="text-[var(--mk-ink)]">{{ dish[0] }}</span><span class="text-[var(--mk-muted)]">{{ dish[1] }}</span>
                                </div>
                            </div>
                            <p class="mt-4 flex justify-between font-[600] text-[var(--mk-ink)]"><span>Total</span><span>7 500 FCFA</span></p>
                            <span class="mt-4 flex h-10 items-center justify-center rounded-[10px] bg-[var(--mk-brand)] text-[12px] font-[600] text-white">Payer avec Mobile Money</span>
                        </div>
                    </PhoneFrame>
                </div>
                <div class="absolute top-[70px] left-[640px] rotate-[3deg]">
                    <PhoneFrame :width="210" :height="420">
                        <div class="flex h-full flex-col items-center bg-[#f6f5fb] px-4 pt-16 text-center">
                            <span class="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f7ee] text-[var(--mk-green)]"><Check :size="26" :stroke-width="2.6" /></span>
                            <p class="mt-4 text-[15px] font-[600] text-[var(--mk-ink)]">Paiement réussi</p>
                            <p class="mt-1 text-[11px] text-[var(--mk-muted)]">7 500 FCFA à Mama Ngudi</p>
                            <p class="mt-6 rounded-[8px] bg-white px-3 py-2 text-[10.5px] text-[var(--mk-muted)] ring-1 ring-black/5">Votre commande est en préparation</p>
                        </div>
                    </PhoneFrame>
                </div>
            </template>

            <!-- Livraison et commandes -->
            <template v-else-if="kind === 'livraison'">
                <div class="absolute top-[40px] left-[200px] w-[480px] overflow-hidden rounded-[10px] bg-white mk-shadow ring-1 ring-black/5">
                    <div class="mk-map relative h-[260px]">
                        <svg class="absolute inset-0 h-full w-full" viewBox="0 0 480 260" fill="none" aria-hidden="true">
                            <path d="M40 220 C 120 200, 140 120, 220 130 S 360 60, 430 50" stroke="#562ae6" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9" />
                            <circle cx="40" cy="220" r="8" fill="#562ae6" />
                            <circle cx="430" cy="50" r="10" fill="#fff" stroke="#ec4899" stroke-width="5" />
                        </svg>
                    </div>
                    <div class="flex items-center justify-between px-5 py-4 text-[12px]">
                        <span>
                            <span class="block font-[500] text-[var(--mk-ink)]">Livraison n° 3051</span>
                            <span class="text-[var(--mk-muted)]">Arrivée chez le client · 12 500 FCFA</span>
                        </span>
                        <span class="rounded-[6px] bg-[var(--mk-brand)] px-3 py-2 text-[11.5px] font-[600] text-white">Demander le paiement</span>
                    </div>
                </div>
                <div class="absolute top-[60px] left-[740px]">
                    <PhoneFrame :width="206" :height="410">
                        <div class="flex h-full flex-col bg-[#f6f5fb] px-4 pt-12">
                            <div class="rounded-[14px] bg-white p-4 text-center shadow-sm ring-1 ring-black/5">
                                <p class="text-[11px] text-[var(--mk-muted)]">Express Bacongo vous demande</p>
                                <p class="mt-1 text-[21px] font-[600] text-[var(--mk-ink)]">12 500 FCFA</p>
                                <p class="mt-2 text-[10.5px] text-[var(--mk-muted)]">Entrez votre code PIN pour confirmer.</p>
                                <div class="mt-4 flex justify-center gap-2.5">
                                    <span v-for="i in 4" :key="i" class="h-2.5 w-2.5 rounded-full" :class="i < 3 ? 'bg-[var(--mk-ink)]' : 'bg-[#e4e2ee]'"></span>
                                </div>
                            </div>
                        </div>
                    </PhoneFrame>
                </div>
            </template>

            <!-- Éducation : frais de scolarité -->
            <template v-else>
                <div class="absolute top-[44px] left-[160px] w-[620px]">
                    <BrowserFrame url="ecole-lespalmiers.cg/frais-de-scolarite">
                        <div class="h-[400px] px-8 pt-6 text-[12px]">
                            <p class="text-[13px] font-[600] text-[var(--mk-ink)]">École Les Palmiers</p>
                            <p class="text-[var(--mk-muted)]">Espace parents</p>
                            <div class="mt-6 rounded-[8px] ring-1 ring-[var(--mk-border)]">
                                <div class="flex justify-between border-b border-[var(--mk-border-soft)] px-4 py-3">
                                    <span><span class="block font-[500] text-[var(--mk-ink)]">Frais de scolarité, 2ᵉ trimestre</span><span class="text-[var(--mk-muted)]">Élève : classe de CM2</span></span>
                                    <span class="font-[600] text-[var(--mk-ink)]">45 000 FCFA</span>
                                </div>
                                <div class="flex justify-between px-4 py-3">
                                    <span class="text-[var(--mk-muted)]">Cantine, 2ᵉ trimestre</span><span class="text-[var(--mk-ink)]">15 000 FCFA</span>
                                </div>
                            </div>
                            <p class="mt-5 text-[11px] text-[var(--mk-muted)]">Numéro Mobile Money</p>
                            <div class="mt-2 flex h-9 items-center rounded-[6px] px-3 ring-1 ring-[var(--mk-border)]"><span class="mr-2 text-[var(--mk-quiet)]">+242</span><span class="mk-mono">05 ••• •• 18</span></div>
                            <span class="mt-5 flex h-9 items-center justify-center rounded-[6px] bg-[var(--mk-brand)] text-[12.5px] font-[600] text-white">Payer 60 000 FCFA</span>
                        </div>
                    </BrowserFrame>
                </div>
                <EventCard class="absolute top-[200px] left-[730px]" event="payment.completed" text="Reçu envoyé aux parents" />
            </template>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from 'vue'
import { Check, Webhook } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import BrowserFrame from '../ui/BrowserFrame.vue'
import PhoneFrame from '../ui/PhoneFrame.vue'

defineProps<{ kind: 'e-commerce' | 'applications-mobiles' | 'livraison' | 'education' }>()

const PRODUCTS = [
    { name: 'Pagne wax, 6 yards', price: '25 000 FCFA', pattern: 'repeating-linear-gradient(45deg,#f97316 0 8px,#fbbf24 8px 16px,#7c3aed 16px 20px,#fbbf24 20px 28px)' },
    { name: 'Sac en raphia', price: '18 000 FCFA', pattern: 'repeating-linear-gradient(90deg,#d6b48a 0 6px,#c19a6b 6px 12px)' },
    { name: 'Boubou brodé', price: '40 000 FCFA', pattern: 'radial-gradient(circle at 30% 30%,#22d3ee 0 12px,transparent 13px),radial-gradient(circle at 70% 70%,#ec4899 0 14px,transparent 15px),#1e1b4b' },
]

const DISHES = [['Poulet DG', '4 500 FCFA'], ['Saka-saka', '2 000 FCFA'], ['Jus de gingembre', '1 000 FCFA']]

/** Carte flottante « événement reçu » */
const EventCard = defineComponent({
    props: { event: String, text: String, muted: Boolean },
    setup(props) {
        return () => h('div', { class: 'flex w-[300px] items-start gap-3 rounded-[10px] bg-white p-4 mk-shadow ring-1 ring-black/5' }, [
            h('span', { class: `flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] ${props.muted ? 'bg-[var(--mk-bg-soft)] text-[var(--mk-muted)]' : 'bg-[var(--mk-brand-50)] text-[var(--mk-brand)]'}` }, [h(Webhook, { size: 16, strokeWidth: 1.8 })]),
            h('span', { class: 'min-w-0 text-[12px] leading-[1.4]' }, [
                h('span', { class: `mk-mono block text-[11px] ${props.muted ? 'text-[var(--mk-muted)]' : 'text-[var(--mk-brand)]'}` }, props.event),
                h('span', { class: 'block text-[var(--mk-ink)]' }, props.text),
            ]),
        ])
    },
})
</script>

<style scoped>
.mk-scene--e-commerce {
    background: linear-gradient(120deg, #c4b5fd 0%, #f0abfc 45%, #fdba74 100%);
}

.mk-scene--applications-mobiles {
    background: linear-gradient(120deg, #93c5fd 0%, #a78bfa 50%, #562ae6 100%);
}

.mk-scene--livraison {
    background: linear-gradient(120deg, #fed7aa 0%, #fb923c 40%, #ec4899 100%);
}

.mk-scene--education {
    background: linear-gradient(120deg, #99f6e4 0%, #60a5fa 45%, #7c3aed 100%);
}

.mk-map {
    background:
        linear-gradient(90deg, rgba(86, 42, 230, 0.06) 1px, transparent 1px) 0 0 / 40px 40px,
        linear-gradient(rgba(86, 42, 230, 0.06) 1px, transparent 1px) 0 0 / 40px 40px,
        #f7f6fc;
}
</style>
