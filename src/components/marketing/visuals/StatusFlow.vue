<template>
    <!-- Cycle de vie d'un paiement (statuts réels) : les trois issues sont parcourues tour à tour -->
    <div ref="rootRef" class="mk-flow-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="580" :height="380" align="center">
            <svg class="absolute inset-0" width="580" height="380" aria-hidden="true">
                <path d="M164 199 H210" class="mk-flow-path is-lit" />
                <path v-for="(final, index) in FINALS" :key="final.status" :d="`M350 199 C 384 199, 384 ${final.y + 31}, 416 ${final.y + 31}`"
                    class="mk-flow-path" :class="{ 'is-lit': index === scenario }" />
            </svg>

            <div class="mk-flow-node absolute top-[168px] left-[24px] is-lit">
                <StatusPill status="PENDING" />
                <p class="mt-1.5 text-[11px] text-[var(--mk-muted)]">Enregistré</p>
            </div>
            <div class="mk-flow-node absolute top-[168px] left-[210px] is-lit">
                <StatusPill status="PROCESSING" />
                <p class="mt-1.5 text-[11px] text-[var(--mk-muted)]">Validation attendue</p>
            </div>
            <div v-for="(final, index) in FINALS" :key="final.status" class="mk-flow-node absolute left-[416px]"
                :class="{ 'is-lit': index === scenario }" :style="{ top: `${final.y}px` }">
                <StatusPill :status="final.status" />
                <p class="mk-mono mt-1.5 text-[10.5px] text-[var(--mk-muted)]">{{ final.event }}</p>
            </div>

            <p class="absolute bottom-[18px] left-[24px] text-[11.5px] text-[var(--mk-muted)]">Un statut final ne change plus.</p>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MkStage from '../ui/MkStage.vue'
import StatusPill from '../ui/StatusPill.vue'
import type { PaymentStatus } from '../types'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const FINALS: { status: PaymentStatus, event: string, y: number }[] = [
    { status: 'SUCCESSFUL', event: 'payment.completed', y: 66 },
    { status: 'FAILED', event: 'payment.failed', y: 168 },
    { status: 'EXPIRED', event: 'payment.expired', y: 270 },
]

const rootRef = ref<HTMLElement | null>(null)
const scenario = ref(0)
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

onMounted(() => {
    if (!rootRef.value || prefersReducedMotion()) return
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (visible) timer = setInterval(() => (scenario.value = (scenario.value + 1) % FINALS.length), 2600)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-flow-bg {
    background:
        radial-gradient(60% 70% at 100% 0%, rgba(86, 42, 230, 0.12), transparent 70%),
        radial-gradient(50% 60% at 0% 100%, rgba(59, 130, 246, 0.1), transparent 70%),
        var(--mk-bg-soft);
}

.mk-flow-path {
    fill: none;
    stroke: var(--mk-brand-100);
    stroke-width: 1.5;
    stroke-dasharray: 4 5;
    transition: stroke 0.4s var(--mk-ease);
}

.mk-flow-path.is-lit {
    stroke: var(--mk-brand);
    animation: mk-flow-dash 1s linear infinite;
}

@keyframes mk-flow-dash {
    to { stroke-dashoffset: -18; }
}

.mk-flow-node {
    width: 140px;
    border-radius: 6px;
    background: #fff;
    padding: 10px 12px;
    box-shadow: 0 0 0 1px var(--mk-border-soft), 0 6px 16px -8px rgba(19, 14, 55, 0.12);
    opacity: 0.55;
    transition: opacity 0.4s var(--mk-ease), box-shadow 0.4s var(--mk-ease), transform 0.4s var(--mk-ease);
}

.mk-flow-node.is-lit {
    opacity: 1;
    transform: translateX(2px);
    box-shadow: 0 0 0 1px var(--mk-brand-200), 0 12px 28px -12px rgba(86, 42, 230, 0.35);
}
</style>
