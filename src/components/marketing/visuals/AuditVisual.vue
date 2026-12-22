<template>
    <!-- Journal d'audit : actions sensibles réelles, auteur, adresse IP, avant / après -->
    <div ref="rootRef" class="mk-audit-bg relative overflow-hidden rounded-[6px]" :class="{ 'is-on': on }">
        <MkStage :width="560" :height="440" align="center">
            <div class="absolute top-[36px] left-[36px] w-[488px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="border-b border-[var(--mk-border-soft)] px-5 py-3.5">
                    <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Journal d’audit</p>
                    <p class="mt-0.5 text-[11px] text-[var(--mk-muted)]">Aujourd’hui</p>
                </div>
                <ol class="px-5 py-2">
                    <li v-for="(entry, index) in ENTRIES" :key="entry.title" class="mk-audit-row flex gap-3 py-2.5" :style="{ '--d': `${index * 140}ms` }">
                        <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--mk-brand-25)] text-[var(--mk-brand)]">
                            <component :is="entry.icon" :size="13" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <p class="text-[12.5px] text-[var(--mk-ink)]">{{ entry.title }}</p>
                            <p class="truncate text-[10.5px] text-[var(--mk-muted)]">{{ entry.by }} · <span class="mk-mono">{{ entry.ip }}</span> · {{ entry.time }}</p>
                        </div>
                    </li>
                </ol>
            </div>
            <div class="mk-audit-diff absolute top-[318px] left-[220px] w-[304px] rounded-[6px] bg-[var(--mk-dark)] p-3.5 mk-shadow">
                <p class="text-[10.5px] text-[var(--mk-dark-muted)]">Webhook modifié</p>
                <p class="mk-mono mt-1.5 truncate text-[11px] text-[#ff9b9b]">− https://mwinda.cg/hooks</p>
                <p class="mk-mono truncate text-[11px] text-[#8ee6b0]">+ https://mwinda.cg/webhooks</p>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Layers, Link, ShieldCheck, Webhook } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { onceVisible } from '../reveal'

// Intitulés réels du journal (ACTION_TITLES de app-detail.adapter)
const ENTRIES = [
    { icon: Layers, title: 'Bascule vers Production', by: 'Grâce Mbemba', ip: '41.211.12.8', time: '10:12' },
    { icon: ShieldCheck, title: 'IP autorisée ajoutée', by: 'Junior Okemba', ip: '41.211.12.8', time: '09:58' },
    { icon: Webhook, title: 'Webhook modifié', by: 'Junior Okemba', ip: '41.211.12.8', time: '09:51' },
    { icon: Link, title: 'URLs de redirection mises à jour', by: 'Grâce Mbemba', ip: '41.211.12.8', time: '09:40' },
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
.mk-audit-bg {
    background:
        radial-gradient(70% 80% at 100% 100%, rgba(236, 72, 153, 0.12), transparent 70%),
        radial-gradient(60% 70% at 0% 0%, rgba(86, 42, 230, 0.13), transparent 70%),
        var(--mk-bg-soft);
}

.mk-audit-row,
.mk-audit-diff {
    opacity: 0;
    transform: translateY(8px);
    transition: opacity 0.5s var(--mk-ease), transform 0.5s var(--mk-ease);
    transition-delay: var(--d, 0ms);
}

.mk-audit-diff {
    transition-delay: 700ms;
}

.is-on .mk-audit-row,
.is-on .mk-audit-diff {
    opacity: 1;
    transform: none;
}
</style>
