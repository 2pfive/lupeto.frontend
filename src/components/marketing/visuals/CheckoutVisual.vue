<template>
    <!-- Parcours d'un paiement : le client saisit son numéro sur le site du marchand, confirme sur son téléphone -->
    <div ref="rootRef" class="relative h-full">
        <div class="mk-swoosh pointer-events-none absolute" aria-hidden="true"></div>
        <MkStage :width="860" :height="480">
            <!-- Fenêtre du site marchand -->
            <div class="absolute top-[18px] left-[232px] w-[620px]">
                <BrowserFrame url="boutique-mwinda.cg/commande">
                    <div class="grid h-[440px] grid-cols-[1fr_236px] text-[12px]">
                        <div class="border-r border-[var(--mk-border-soft)] px-7 pt-5">
                            <p class="text-[13px] font-[650] tracking-[0.08em] text-[var(--mk-ink)]">MWINDA</p>
                            <p class="mt-6 text-[11px] text-[var(--mk-muted)]">Moyen de paiement</p>
                            <div class="mt-2 overflow-hidden rounded-[6px] ring-1 ring-[var(--mk-border)]">
                                <div class="flex items-center gap-2.5 bg-[var(--mk-brand-25)] px-3 py-2.5 ring-1 ring-[var(--mk-brand-200)]">
                                    <span class="flex h-3.5 w-3.5 items-center justify-center rounded-full ring-1 ring-[var(--mk-brand)]"><span class="h-2 w-2 rounded-full bg-[var(--mk-brand)]"></span></span>
                                    <span class="rounded-[3px] bg-[#ffcb05] px-1 text-[9px] font-[800] text-[#1d1d1b]">MTN</span>
                                    <span class="font-[500] text-[var(--mk-ink)]">MoMo</span>
                                </div>
                                <div class="flex items-center gap-2.5 border-t border-[var(--mk-border-soft)] px-3 py-2.5 text-[var(--mk-quiet)]">
                                    <span class="h-3.5 w-3.5 rounded-full ring-1 ring-[var(--mk-border)]"></span>
                                    <span class="text-[10px] font-[700] text-[#e40000]/50">airtel</span>
                                    <span>Airtel Money</span>
                                    <span class="ml-auto rounded-full bg-[var(--mk-bg-soft)] px-1.5 text-[10px]">Bientôt</span>
                                </div>
                            </div>
                            <p class="mt-5 text-[11px] text-[var(--mk-muted)]">Numéro Mobile Money</p>
                            <div class="mt-2 flex h-9 items-center rounded-[6px] px-3 ring-1 transition-shadow"
                                :class="typing ? 'ring-2 ring-[var(--mk-brand-300)]' : 'ring-[var(--mk-border)]'">
                                <span class="mr-2 text-[var(--mk-quiet)]">+242</span>
                                <span class="mk-mono text-[12.5px] text-[var(--mk-ink)]">{{ typedNumber }}</span>
                                <span v-if="typing" class="mk-caret ml-px h-4 w-px bg-[var(--mk-brand)]"></span>
                            </div>
                            <button type="button" tabindex="-1" class="mt-5 flex h-9 w-full items-center justify-center gap-2 rounded-[6px] text-[12.5px] font-[600] text-white transition-colors duration-300"
                                :class="paid ? 'bg-[var(--mk-green)]' : waiting ? 'bg-[var(--mk-brand-400)]' : 'bg-[var(--mk-brand)]'">
                                <template v-if="paid"><Check :size="14" :stroke-width="2.6" /> Paiement confirmé</template>
                                <template v-else-if="waiting"><span class="mk-spin h-3 w-3 rounded-full border-2 border-white/40 border-t-white"></span> Confirmez sur votre téléphone</template>
                                <template v-else>Payer 25 000 FCFA</template>
                            </button>
                            <p class="mt-3 flex items-center justify-center gap-1 text-[10px] text-[var(--mk-quiet)]">
                                <Lock :size="9" /> Paiement traité par LupétoPay
                            </p>
                        </div>
                        <div class="bg-[var(--mk-bg-soft)] px-5 pt-5">
                            <p class="text-[12px] font-[500] text-[var(--mk-ink)]">Récapitulatif de la commande</p>
                            <div class="mt-4 flex gap-3 rounded-[6px] bg-white p-2.5 ring-1 ring-[var(--mk-border-soft)]">
                                <span class="mk-fabric h-12 w-12 shrink-0 rounded-[4px]"></span>
                                <span class="leading-[1.35]">
                                    <span class="block text-[11.5px] text-[var(--mk-ink)]">Pagne wax, 6 yards</span>
                                    <span class="text-[11px] text-[var(--mk-muted)]">25 000 FCFA</span>
                                </span>
                            </div>
                            <dl class="mt-4 flex flex-col gap-2 text-[11.5px]">
                                <div class="flex justify-between"><dt class="text-[var(--mk-muted)]">Sous-total</dt><dd class="text-[var(--mk-ink)]">25 000 FCFA</dd></div>
                                <div class="flex justify-between"><dt class="text-[var(--mk-muted)]">Livraison</dt><dd class="text-[var(--mk-ink)]">Offerte</dd></div>
                                <div class="mt-1 flex justify-between border-t border-[var(--mk-border)] pt-3 font-[600]"><dt class="text-[var(--mk-ink)]">Total</dt><dd class="text-[var(--mk-ink)]">25 000 FCFA</dd></div>
                            </dl>
                            <div class="mt-5 flex items-center justify-between rounded-[6px] bg-white px-2.5 py-2 ring-1 ring-[var(--mk-border-soft)]">
                                <span class="mk-mono text-[10.5px] text-[var(--mk-muted)]">CMD-1042</span>
                                <StatusPill :status="status" />
                            </div>
                        </div>
                    </div>
                </BrowserFrame>
            </div>

            <!-- Téléphone du client -->
            <div class="absolute top-[56px] left-[36px]">
                <PhoneFrame :width="206" :height="420">
                    <div class="flex h-full flex-col bg-[#f6f5fb] px-4 pt-11">
                        <p class="text-center text-[10px] text-[var(--mk-quiet)]">MTN MoMo</p>
                        <Transition name="mk-phone" mode="out-in">
                            <div v-if="!prompt" key="idle" class="mt-10 flex flex-col items-center text-center">
                                <span class="flex h-11 w-11 items-center justify-center rounded-full bg-[#ffcb05] text-[11px] font-[800] text-[#1d1d1b]">MTN</span>
                                <p class="mt-4 text-[12px] text-[var(--mk-muted)]">En attente d'une demande de paiement</p>
                            </div>
                            <div v-else-if="!paid" key="prompt" class="mt-6 rounded-[14px] bg-white p-4 text-center shadow-sm ring-1 ring-black/5">
                                <p class="text-[11px] text-[var(--mk-muted)]">Boutique Mwinda vous demande</p>
                                <p class="mt-1 text-[22px] font-[600] tracking-[-0.02em] text-[var(--mk-ink)]">25 000 FCFA</p>
                                <p class="mt-2 text-[10.5px] leading-[1.4] text-[var(--mk-muted)]">Entrez votre code PIN pour confirmer le paiement.</p>
                                <div class="mt-4 flex justify-center gap-2.5" aria-hidden="true">
                                    <span v-for="i in 4" :key="i" class="h-2.5 w-2.5 rounded-full transition-colors duration-200"
                                        :class="i <= pinDots ? 'bg-[var(--mk-ink)]' : 'bg-[#e4e2ee]'"></span>
                                </div>
                                <div class="mt-5 grid grid-cols-3 gap-1.5 text-[13px] text-[var(--mk-ink)]">
                                    <span v-for="key in KEYS" :key="key" class="rounded-[8px] bg-[var(--mk-bg-soft)] py-1.5">{{ key }}</span>
                                </div>
                            </div>
                            <div v-else key="paid" class="mt-12 flex flex-col items-center text-center">
                                <span class="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f7ee] text-[var(--mk-green)]">
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                                        <path class="mk-check" d="M5 12.5l4.5 4.5L19 7.5" />
                                    </svg>
                                </span>
                                <p class="mt-4 text-[15px] font-[600] text-[var(--mk-ink)]">Paiement réussi</p>
                                <p class="mt-1 text-[11px] text-[var(--mk-muted)]">25 000 FCFA à Boutique Mwinda</p>
                            </div>
                        </Transition>
                    </div>
                </PhoneFrame>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Lock } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import BrowserFrame from '../ui/BrowserFrame.vue'
import PhoneFrame from '../ui/PhoneFrame.vue'
import StatusPill from '../ui/StatusPill.vue'
import type { PaymentStatus } from '../types'
import { between, progress, useCycle } from '../motion'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
const NUMBER = '06 512 34 56'

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 10_000, 6_200)

const typing = computed(() => between(t.value, 600, 2_500))
const typedNumber = computed(() => NUMBER.slice(0, Math.round(progress(t.value, 700, 2_300) * NUMBER.length)))
const waiting = computed(() => between(t.value, 2_700, 5_600))
const prompt = computed(() => t.value >= 3_000)
const pinDots = computed(() => Math.floor(progress(t.value, 3_500, 5_100) * 4))
const paid = computed(() => t.value >= 5_600)

const status = computed<PaymentStatus>(() => {
    if (paid.value) return 'SUCCESSFUL'
    if (t.value >= 3_000) return 'PROCESSING'
    return 'PENDING'
})
</script>

<style scoped>
/* Traînée de couleur derrière la fenêtre, comme sur la carte de référence */
.mk-swoosh {
    top: -40px;
    right: -60px;
    width: 76%;
    height: 210px;
    border-radius: 999px;
    transform: rotate(-17deg);
    background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, #ffb27a 30%, #fb6fa8 58%, #8b5cf6 82%, #562ae6 100%);
    filter: blur(2px);
    opacity: 0.9;
}

.mk-fabric {
    background:
        repeating-linear-gradient(45deg, #f97316 0 6px, #fbbf24 6px 12px, #7c3aed 12px 15px, #fbbf24 15px 21px);
}

.mk-caret {
    animation: mk-blink 1s steps(1) infinite;
}

.mk-spin {
    animation: mk-spin 0.8s linear infinite;
}

.mk-check {
    stroke-dasharray: 24;
    stroke-dashoffset: 24;
    animation: mk-draw 500ms 150ms var(--mk-ease) forwards;
}

.mk-phone-enter-active,
.mk-phone-leave-active {
    transition: opacity 300ms var(--mk-ease), transform 400ms var(--mk-ease);
}

.mk-phone-enter-from {
    opacity: 0;
    transform: translateY(16px) scale(0.96);
}

.mk-phone-leave-to {
    opacity: 0;
    transform: scale(0.98);
}

@keyframes mk-blink {
    50% {
        opacity: 0;
    }
}

@keyframes mk-spin {
    to {
        transform: rotate(360deg);
    }
}

@keyframes mk-draw {
    to {
        stroke-dashoffset: 0;
    }
}
</style>
