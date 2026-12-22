<template>
    <!-- Événements envoyés au serveur du marchand + calendrier réel des nouvelles tentatives -->
    <div ref="rootRef" class="mk-webhook-bg relative h-full">
        <MkStage :width="400" :height="470" align="center">
            <div class="absolute inset-x-[24px] top-[8px] rounded-[8px] bg-white p-4 mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center gap-2.5">
                    <span class="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--mk-brand-50)] text-[var(--mk-brand)]">
                        <Webhook :size="16" :stroke-width="1.8" />
                    </span>
                    <span class="min-w-0 leading-[1.3]">
                        <span class="block text-[12.5px] font-[500] text-[var(--mk-ink)]">Point de terminaison</span>
                        <span class="mk-mono block truncate text-[10.5px] text-[var(--mk-muted)]">https://boutique-mwinda.cg/webhooks</span>
                    </span>
                </div>
                <ul class="relative mt-4 h-[132px] overflow-hidden">
                    <TransitionGroup name="mk-event">
                        <li v-for="event in visibleEvents" :key="event.id"
                            class="flex h-[44px] items-center gap-2 border-t border-[var(--mk-border-soft)] text-[11px]">
                            <span class="mk-mono flex-1 truncate text-[var(--mk-ink)]">{{ event.type }}</span>
                            <span class="mk-mono rounded-[4px] bg-[#e8f7ee] px-1.5 py-px text-[10.5px] font-[600] text-[#16803c]">200</span>
                            <span class="w-[62px] text-right text-[10.5px] text-[var(--mk-quiet)]">{{ event.age }}</span>
                        </li>
                    </TransitionGroup>
                </ul>
                <p class="mk-mono mt-1 truncate rounded-[4px] bg-[var(--mk-bg-soft)] px-2 py-1.5 text-[10px] text-[var(--mk-muted)]">
                    LupetoPay-Signature: t=1797612204,v1=9f2c…
                </p>
            </div>

            <div class="absolute inset-x-[24px] top-[262px] rounded-[8px] bg-white p-4 mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Nouvelles tentatives automatiques</p>
                <p class="mt-0.5 text-[11px] text-[var(--mk-muted)]">Si votre serveur ne répond pas, l'envoi est retenté.</p>
                <div class="relative mt-6 mb-1 h-[52px]">
                    <div class="absolute top-[9px] right-2 left-2 h-[2px] rounded-full bg-[var(--mk-border)]"></div>
                    <div class="mk-retry-bar absolute top-[9px] left-2 h-[2px] rounded-full" :style="{ width: `calc((100% - 16px) * ${retryProgress})` }"></div>
                    <div class="absolute inset-x-0 top-0 flex justify-between">
                        <span v-for="(step, index) in RETRIES" :key="step" class="flex w-[52px] flex-col items-center gap-2">
                            <span class="h-5 w-5 rounded-full border-2 bg-white transition-colors duration-300"
                                :class="index < reached ? 'border-[var(--mk-brand)] bg-[var(--mk-brand)]' : 'border-[var(--mk-border)]'">
                                <Check v-if="index < reached && index === RETRIES.length - 1" :size="12" class="text-white" />
                            </span>
                            <span class="mk-mono text-[10px] text-[var(--mk-muted)]">{{ step }}</span>
                        </span>
                    </div>
                </div>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Webhook } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { progress, useCycle } from '../motion'

// Événements et délais réels (notification-service, webhook.service.ts)
const EVENTS = ['payment.completed', 'payment.failed', 'payment.completed', 'payment.expired', 'payment.completed']
const RETRIES = ['30 s', '2 min', '10 min', '1 h', '6 h']

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 9_000, 8_000)

const visibleEvents = computed(() => {
    const count = Math.min(EVENTS.length, 2 + Math.floor(t.value / 1_400))
    return Array.from({ length: count }, (_, i) => {
        const index = count - 1 - i
        return { id: index, type: EVENTS[index], age: i === 0 ? 'à l’instant' : `il y a ${i * 2} min` }
    }).slice(0, 3)
})

const retryProgress = computed(() => progress(t.value, 1_000, 7_000))
const reached = computed(() => Math.min(RETRIES.length, Math.floor(retryProgress.value * (RETRIES.length - 1) + 1.0001)))
</script>

<style scoped>
.mk-webhook-bg {
    background: linear-gradient(180deg, #fff 0%, #fff 30%, #efe9ff 62%, #c7b5ff 85%, #8b5cf6 100%);
}

.mk-retry-bar {
    background: linear-gradient(90deg, #8b5cf6, var(--mk-brand));
}

.mk-event-enter-active {
    transition: opacity 400ms var(--mk-ease), transform 500ms var(--mk-ease);
}

.mk-event-leave-active {
    position: absolute;
    left: 0;
    right: 0;
    transition: opacity 200ms;
}

.mk-event-move {
    transition: transform 500ms var(--mk-ease);
}

.mk-event-enter-from {
    opacity: 0;
    transform: translateY(-16px);
}

.mk-event-leave-to {
    opacity: 0;
}
</style>
