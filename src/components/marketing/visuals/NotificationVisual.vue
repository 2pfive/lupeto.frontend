<template>
    <!-- Catégories de notifications partageables avec tout le workspace (catégories réelles) -->
    <div ref="rootRef" class="mk-notif-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="420" align="center">
            <div class="absolute top-[40px] left-[36px] w-[488px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="border-b border-[var(--mk-border-soft)] px-5 py-3.5">
                    <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Notifications du workspace</p>
                    <p class="mt-0.5 text-[11px] text-[var(--mk-muted)]">Partager avec tous les membres</p>
                </div>
                <ul class="px-5 py-1">
                    <li v-for="(item, index) in CATEGORIES" :key="item.label" class="flex items-center gap-3 border-b border-[var(--mk-border-soft)] py-3 last:border-0">
                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--mk-brand-25)] text-[var(--mk-brand)]">
                            <component :is="item.icon" :size="15" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <p class="text-[12.5px] text-[var(--mk-ink)]">{{ item.label }}</p>
                            <p class="truncate text-[10.5px] text-[var(--mk-muted)]">{{ item.text }}</p>
                        </div>
                        <span class="mk-switch" :class="{ 'is-on': shared[index] }" aria-hidden="true"><span></span></span>
                    </li>
                </ul>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { BadgeCheck, CreditCard, Rocket, Trash2 } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const CATEGORIES = [
    { icon: Rocket, label: 'Mises en production', text: 'Demandes de passage en production et réponses' },
    { icon: Trash2, label: 'Suppressions d’applications', text: 'Application supprimée, avec le motif indiqué' },
    { icon: CreditCard, label: 'Paiements', text: 'Paiement de production réussi, échoué ou expiré' },
    { icon: BadgeCheck, label: 'Dossier marchand et KYC', text: 'Soumission, examen et décision' },
]

const rootRef = ref<HTMLElement | null>(null)
const shared = ref([true, false, true, false])
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined
let cursor = 0

onMounted(() => {
    if (!rootRef.value || prefersReducedMotion()) return
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (!visible) return
        timer = setInterval(() => {
            cursor = (cursor + 1) % CATEGORIES.length
            shared.value = shared.value.map((value, index) => (index === cursor ? !value : value))
        }, 1800)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-notif-bg {
    background:
        radial-gradient(70% 80% at 100% 100%, rgba(251, 146, 60, 0.16), transparent 70%),
        radial-gradient(60% 70% at 0% 0%, rgba(86, 42, 230, 0.12), transparent 70%),
        var(--mk-bg-soft);
}

.mk-switch {
    position: relative;
    display: inline-block;
    height: 18px;
    width: 32px;
    flex-shrink: 0;
    border-radius: 999px;
    background: var(--mk-border);
    transition: background-color 0.3s var(--mk-ease);
}

.mk-switch span {
    position: absolute;
    top: 2px;
    left: 2px;
    height: 14px;
    width: 14px;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 1px 2px rgba(19, 14, 55, 0.2);
    transition: transform 0.3s var(--mk-ease);
}

.mk-switch.is-on {
    background: var(--mk-brand);
}

.mk-switch.is-on span {
    transform: translateX(14px);
}
</style>
