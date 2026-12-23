<template>
    <!-- Contrôles appliqués à chaque appel : token, liste blanche d'IP, environnement (codes d'erreur réels) -->
    <div ref="rootRef" class="mk-access-bg relative h-full">
        <MkStage :width="400" :height="470" align="center">
            <div class="absolute inset-x-[36px] top-[8px] rounded-t-[8px] bg-white p-4 ring-1 ring-[var(--mk-border-soft)]">
                <p class="text-[11px] text-[var(--mk-muted)]">Requête entrante</p>
                <p class="mk-mono mt-1 text-[12px] text-[var(--mk-ink)]"><span class="text-[var(--mk-brand)]">POST</span> /payment/collections</p>
                <dl class="mt-3 flex flex-col gap-2 text-[11px]">
                    <div class="flex h-8 items-center justify-between rounded-[6px] px-2.5 ring-1 ring-[var(--mk-border-soft)]">
                        <dt class="text-[var(--mk-muted)]">Clé</dt><dd class="mk-mono text-[var(--mk-ink)]">LPPRD-••••••3f9a</dd>
                    </div>
                    <div class="flex h-8 items-center justify-between rounded-[6px] px-2.5 ring-1 transition-colors duration-300"
                        :class="refused && t > 3_600 ? 'ring-[#f5b5b5] bg-[#fdf3f3]' : 'ring-[var(--mk-border-soft)]'">
                        <dt class="text-[var(--mk-muted)]">Adresse IP</dt><dd class="mk-mono text-[var(--mk-ink)]">{{ refused ? '198.51.100.7' : '203.0.113.24' }}</dd>
                    </div>
                </dl>
            </div>
            <div class="absolute inset-x-[36px] top-[166px] rounded-b-[8px] border-t border-[var(--mk-border-soft)] bg-white p-4 mk-shadow ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between">
                    <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Contrôle de la requête</p>
                    <span class="mk-mono text-[10.5px] text-[var(--mk-muted)]">{{ Math.round(scan * 100) }} %</span>
                </div>
                <div class="mt-3 h-[5px] overflow-hidden rounded-full bg-[var(--mk-bg-soft)]">
                    <div class="mk-scan h-full rounded-full" :style="{ width: `${scan * 100}%` }"></div>
                </div>
                <ul class="mt-4 flex flex-col gap-2.5 text-[11.5px]">
                    <li v-for="(check, index) in checks" :key="check.label" class="flex items-center gap-2.5 transition-opacity duration-300"
                        :class="index < done ? 'opacity-100' : 'opacity-30'">
                        <span class="flex h-[18px] w-[18px] items-center justify-center rounded-full"
                            :class="index < done ? (check.ok ? 'bg-[var(--mk-green)] text-white' : 'bg-[#dc2626] text-white') : 'ring-1 ring-[var(--mk-border)] text-transparent'">
                            <component :is="check.ok ? Check : X" :size="11" :stroke-width="3" />
                        </span>
                        <span class="text-[var(--mk-ink)]">{{ check.label }}</span>
                    </li>
                </ul>
                <div class="mt-4 flex h-9 items-center justify-between rounded-[6px] px-3 text-[11.5px] transition-colors duration-300"
                    :class="!finished ? 'bg-[var(--mk-bg-soft)] text-[var(--mk-muted)]' : refused ? 'bg-[#fdecec] text-[#b42323]' : 'bg-[#e8f7ee] text-[#16803c]'">
                    <span class="font-[500]">{{ !finished ? 'Vérification…' : refused ? 'Requête refusée' : 'Requête acceptée' }}</span>
                    <span v-if="finished" class="mk-mono text-[10.5px]">{{ refused ? '403 IP_NOT_ALLOWED' : '201 Created' }}</span>
                </div>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, X } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { progress, useCycle } from '../motion'

const rootRef = ref<HTMLElement | null>(null)
const clock = useCycle(rootRef, 13_000, 5_800)

// Deux requêtes : la première depuis une IP autorisée, la seconde depuis une IP inconnue
const refused = computed(() => clock.value >= 6_500)
const t = computed(() => (refused.value ? clock.value - 6_500 : clock.value))
const scan = computed(() => progress(t.value, 600, 4_200))

const checks = computed(() => [
    { label: 'Token valide (15 minutes)', ok: true },
    { label: 'Adresse IP dans la liste blanche', ok: !refused.value },
    { label: 'Application en production', ok: true },
].slice(0, refused.value ? 2 : 3))

const done = computed(() => Math.floor(scan.value * checks.value.length + 0.0001))
const finished = computed(() => scan.value >= 1)
</script>

<style scoped>
.mk-access-bg {
    background:
        linear-gradient(rgba(86, 42, 230, 0.05) 1px, transparent 1px) 0 0 / 32px 32px,
        linear-gradient(90deg, rgba(86, 42, 230, 0.05) 1px, transparent 1px) 0 0 / 32px 32px,
        linear-gradient(180deg, #fff 0%, #fff 35%, #f3ecff 65%, #c9b3ff 88%, #7c4dff 100%);
}

.mk-scan {
    background: linear-gradient(90deg, #ec4899, #8b5cf6 55%, #562ae6);
    transition: width 120ms linear;
}
</style>
