<template>
    <!-- Historique des transactions et panneau de détail (champs et sources réels du tableau de bord) -->
    <div ref="rootRef" class="mk-tx-bg relative overflow-hidden rounded-[6px]" :class="{ 'is-on': on }">
        <MkStage :width="600" :height="460" align="center">
            <!-- Liste filtrée -->
            <div class="absolute top-[36px] left-[28px] w-[330px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="border-b border-[var(--mk-border-soft)] p-3.5">
                    <div class="flex items-center gap-2 rounded-[4px] bg-[var(--mk-bg-soft)] px-2.5 py-1.5 text-[11.5px] text-[var(--mk-muted)]">
                        <Search :size="12" /> <span class="mk-mono text-[var(--mk-ink)]">CMD-10</span><span class="mk-caret"></span>
                    </div>
                    <div class="mt-2.5 flex gap-1.5 text-[10.5px]">
                        <span class="rounded-full bg-[var(--mk-brand-50)] px-2 py-0.5 text-[var(--mk-brand)]">Production</span>
                        <span class="rounded-full bg-[var(--mk-bg-soft)] px-2 py-0.5 text-[var(--mk-muted)]">Tous les statuts</span>
                        <span class="rounded-full bg-[var(--mk-bg-soft)] px-2 py-0.5 text-[var(--mk-muted)]">Boutique Mwinda</span>
                    </div>
                </div>
                <ul class="px-3.5 py-1">
                    <li v-for="(row, index) in ROWS" :key="row.ref" class="mk-tx-row flex items-center justify-between border-b border-[var(--mk-border-soft)] py-2.5 last:border-0"
                        :class="{ 'is-selected': index === 1 }" :style="{ '--d': `${index * 90}ms` }">
                        <div>
                            <p class="mk-mono text-[11.5px] text-[var(--mk-ink)]">{{ row.ref }}</p>
                            <p class="text-[10.5px] text-[var(--mk-muted)]">{{ row.amount }}</p>
                        </div>
                        <StatusPill :status="row.status" />
                    </li>
                </ul>
            </div>

            <!-- Panneau de détail -->
            <div class="mk-tx-panel absolute top-[20px] left-[300px] w-[272px] rounded-[8px] bg-white p-4 mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between">
                    <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Détail de la transaction</p>
                    <X :size="13" class="text-[var(--mk-quiet)]" />
                </div>
                <p class="mt-3 text-[20px] tracking-[-0.02em] text-[var(--mk-ink)]">25 000 FCFA</p>
                <dl class="mt-3 space-y-1.5 text-[11px]">
                    <div v-for="item in DETAILS" :key="item[0]" class="flex justify-between gap-3">
                        <dt class="text-[var(--mk-muted)]">{{ item[0] }}</dt>
                        <dd class="mk-mono truncate text-[var(--mk-ink)]">{{ item[1] }}</dd>
                    </div>
                </dl>
                <p class="mt-4 text-[11px] font-[500] text-[var(--mk-ink)]">Historique</p>
                <ol class="mt-2">
                    <li v-for="(entry, index) in HISTORY" :key="entry.status" class="mk-tx-hist flex gap-2.5" :style="{ '--d': `${500 + index * 260}ms` }">
                        <div class="flex flex-col items-center">
                            <span class="mt-1 h-2 w-2 rounded-full" :class="index === HISTORY.length - 1 ? 'bg-[var(--mk-brand)]' : 'bg-[var(--mk-border)]'"></span>
                            <span v-if="index < HISTORY.length - 1" class="w-px flex-1 bg-[var(--mk-border)]"></span>
                        </div>
                        <div class="pb-2.5">
                            <p class="text-[11px] font-[500] text-[var(--mk-ink)]">{{ entry.label }}</p>
                            <p class="text-[10px] text-[var(--mk-muted)]">{{ entry.time }} · {{ entry.source }}</p>
                        </div>
                    </li>
                </ol>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Search, X } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import StatusPill from '../ui/StatusPill.vue'
import type { PaymentStatus } from '../types'
import { onceVisible } from '../reveal'

const ROWS: { ref: string, amount: string, status: PaymentStatus }[] = [
    { ref: 'CMD-1043', amount: '12 500 FCFA', status: 'PROCESSING' },
    { ref: 'CMD-1042', amount: '25 000 FCFA', status: 'SUCCESSFUL' },
    { ref: 'CMD-1041', amount: '7 500 FCFA', status: 'EXPIRED' },
    { ref: 'CMD-1040', amount: '40 000 FCFA', status: 'SUCCESSFUL' },
    { ref: 'CMD-1039', amount: '5 000 FCFA', status: 'FAILED' },
]

const DETAILS = [
    ['Référence marchand', 'CMD-1042'],
    ['Payeur', '+242 06 ••• •• 56'],
    ['Opérateur', 'MTN MoMo'],
    ['Environnement', 'Production'],
]

// Sources réelles de l'historique (PAYMENT_SOURCES)
const HISTORY = [
    { status: 'PENDING', label: 'En attente', time: '09:41:02', source: 'Requête marchand' },
    { status: 'PROCESSING', label: 'En cours', time: '09:41:03', source: 'Requête marchand' },
    { status: 'SUCCESSFUL', label: 'Réussie', time: '09:41:37', source: 'Notification opérateur' },
]

const rootRef = ref<HTMLElement | null>(null)
const on = ref(false)
let stop: (() => void) | undefined

onMounted(() => {
    if (rootRef.value) stop = onceVisible(rootRef.value, () => (on.value = true), 0.35)
})
onBeforeUnmount(() => stop?.())
</script>

<style scoped>
.mk-tx-bg {
    background:
        radial-gradient(70% 80% at 100% 100%, rgba(59, 130, 246, 0.14), transparent 70%),
        radial-gradient(60% 70% at 0% 0%, rgba(86, 42, 230, 0.12), transparent 70%),
        var(--mk-bg-soft);
}

.mk-tx-row {
    transition: background-color 0.3s;
}

.mk-tx-row.is-selected {
    margin: 0 -14px;
    padding-left: 14px;
    padding-right: 14px;
    background: var(--mk-brand-25);
}

.mk-tx-panel {
    opacity: 0;
    transform: translateX(24px);
    transition: opacity 0.7s var(--mk-ease) 0.25s, transform 0.7s var(--mk-ease) 0.25s;
}

.is-on .mk-tx-panel {
    opacity: 1;
    transform: none;
}

.mk-tx-hist {
    opacity: 0;
    transition: opacity 0.5s var(--mk-ease);
    transition-delay: var(--d, 0ms);
}

.is-on .mk-tx-hist {
    opacity: 1;
}

.mk-caret {
    display: inline-block;
    width: 1px;
    height: 11px;
    margin-left: -6px;
    background: var(--mk-brand);
    animation: mk-caret 1s steps(1) infinite;
}

@keyframes mk-caret {
    50% { opacity: 0; }
}
</style>
