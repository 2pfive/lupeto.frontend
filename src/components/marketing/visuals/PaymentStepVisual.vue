<template>
    <!-- Les quatre temps d'un paiement, illustrés avec les vrais appels et statuts de l'API -->
    <div ref="rootRef" class="mk-step-visual relative h-full" :class="{ 'is-on': on }">
        <MkStage :width="496" :height="300" align="center">
            <!-- 1. Votre serveur crée la demande -->
            <template v-if="step === 'create'">
                <div class="mk-step-in absolute top-[34px] left-[40px] w-[416px] rounded-[8px] bg-[var(--mk-dark)] p-5 mk-shadow">
                    <p class="mk-mono text-[12px] text-[var(--mk-dark-muted)]"><span class="text-[var(--mk-brand-300)]">POST</span> /payment/collections</p>
                    <pre class="mk-mono mt-3 text-[12px] leading-[1.75] text-[var(--mk-dark-text)]">{
  <span class="text-[#f7a8d8]">"amount"</span>: <span class="text-[#fbbf8a]">25000</span>,
  <span class="text-[#f7a8d8]">"payer"</span>: { <span class="text-[#f7a8d8]">"msisdn"</span>: <span class="text-[#8ee6b0]">"242069371929"</span> },
  <span class="text-[#f7a8d8]">"merchant_reference"</span>: <span class="text-[#8ee6b0]">"CMD-1042"</span>
}</pre>
                </div>
                <div class="mk-step-in absolute top-[214px] left-[196px] flex w-[260px] items-center justify-between rounded-[6px] bg-white px-4 py-3 mk-shadow ring-1 ring-[var(--mk-border-soft)]"
                    style="--d: 380ms">
                    <span class="mk-mono text-[12px] text-[var(--mk-ink)]">201 Created</span>
                    <StatusPill status="PROCESSING" />
                </div>
            </template>

            <!-- 2. Le client confirme sur son téléphone -->
            <template v-else-if="step === 'confirm'">
                <div class="mk-step-in absolute top-[22px] left-[156px]">
                    <PhoneFrame :width="184" :height="330">
                        <div class="flex h-full flex-col bg-[#fffbea] px-3.5 pt-9 text-center">
                            <span class="mx-auto rounded-[4px] bg-[#ffcc00] px-1.5 py-0.5 text-[10px] font-[700] text-[#1a1a1a]">MTN</span>
                            <p class="mt-3 text-[11.5px] leading-[1.45] text-[#3b3726]">Confirmez le paiement de <b>25 000 FCFA</b> à Boutique Mwinda.</p>
                            <p class="mt-4 text-[10px] text-[#8a8466]">Code secret</p>
                            <div class="mt-1.5 flex justify-center gap-1.5">
                                <span v-for="n in 5" :key="n" class="mk-pin h-2 w-2 rounded-full bg-[#3b3726]" :style="{ '--d': `${300 + n * 160}ms` }"></span>
                            </div>
                        </div>
                    </PhoneFrame>
                </div>
            </template>

            <!-- 3. LupétoPay notifie votre serveur -->
            <template v-else-if="step === 'notify'">
                <div class="mk-step-in absolute top-[30px] left-[40px] w-[416px] rounded-[8px] bg-white p-5 mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                    <p class="mk-mono text-[12px] text-[var(--mk-muted)]"><span class="text-[var(--mk-brand)]">POST</span> https://boutique-mwinda.cg/webhooks</p>
                    <div class="mt-3 space-y-1 rounded-[4px] bg-[var(--mk-bg-soft)] p-3 mk-mono text-[11.5px] text-[var(--mk-ink)]">
                        <p>LupetoPay-Event: <span class="text-[var(--mk-brand)]">payment.completed</span></p>
                        <p class="truncate">LupetoPay-Signature: t=1766400312,v1=5f2c…9ab1</p>
                    </div>
                    <div class="mt-3 flex items-center gap-2 text-[12px] text-[var(--mk-muted)]">
                        <span class="mk-mono">CMD-1042</span>
                        <StatusPill status="SUCCESSFUL" />
                    </div>
                </div>
                <div class="mk-step-in absolute top-[214px] left-[276px] rounded-[6px] bg-[var(--mk-dark)] px-4 py-3 mk-shadow" style="--d: 420ms">
                    <p class="mk-mono text-[12px] text-[#8ee6b0]">200 OK <span class="text-[var(--mk-dark-muted)]">· votre serveur</span></p>
                </div>
            </template>

            <!-- 4. Statut final -->
            <template v-else>
                <div class="mk-step-in absolute top-[30px] left-[40px] w-[416px] rounded-[8px] bg-white p-5 mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                    <p class="mk-mono text-[12px] text-[var(--mk-muted)]"><span class="text-[var(--mk-brand)]">GET</span> /payment/collections/{id}</p>
                    <ol class="mt-4 space-y-3">
                        <li v-for="(row, index) in TIMELINE" :key="row.status" class="mk-step-in flex items-center gap-3"
                            :style="{ '--d': `${200 + index * 260}ms` }">
                            <span class="h-2 w-2 rounded-full" :class="index === TIMELINE.length - 1 ? 'bg-[var(--mk-green)]' : 'bg-[var(--mk-brand-200)]'"></span>
                            <StatusPill :status="row.status" />
                            <span class="text-[12px] text-[var(--mk-muted)]">{{ row.label }}</span>
                        </li>
                    </ol>
                </div>
            </template>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MkStage from '../ui/MkStage.vue'
import PhoneFrame from '../ui/PhoneFrame.vue'
import StatusPill from '../ui/StatusPill.vue'
import type { PaymentStatus } from '../types'
import { onceVisible } from '../reveal'

defineProps<{ step: 'create' | 'confirm' | 'notify' | 'final' }>()

const TIMELINE: { status: PaymentStatus, label: string }[] = [
    { status: 'PENDING', label: 'Demande enregistrée' },
    { status: 'PROCESSING', label: 'Transmise à l’opérateur' },
    { status: 'SUCCESSFUL', label: 'Confirmée par l’opérateur' },
]

const rootRef = ref<HTMLElement | null>(null)
const on = ref(false)
let stop: (() => void) | undefined

onMounted(() => {
    if (rootRef.value) stop = onceVisible(rootRef.value, () => (on.value = true), 0.4)
})
onBeforeUnmount(() => stop?.())
</script>

<style scoped>
.mk-step-visual {
    background:
        radial-gradient(80% 70% at 85% 10%, var(--mk-brand-50), transparent 70%),
        var(--mk-bg-soft);
}

.mk-step-in {
    opacity: 0;
    transform: translateY(10px);
    transition: opacity 0.6s var(--mk-ease), transform 0.6s var(--mk-ease);
    transition-delay: var(--d, 0ms);
}

.is-on .mk-step-in {
    opacity: 1;
    transform: none;
}

.mk-pin {
    opacity: 0.15;
    transition: opacity 0.2s;
    transition-delay: var(--d, 0ms);
}

.is-on .mk-pin {
    opacity: 1;
}
</style>
