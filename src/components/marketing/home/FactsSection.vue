<template>
    <!-- « Le pilier du commerce mondial » : chiffres (ici, caractéristiques réelles du produit) et faisceau lumineux -->
    <section class="relative overflow-hidden bg-[var(--mk-bg-soft)]">
        <div class="mk-container pt-20 lg:pt-[120px]">
            <h2 v-reveal class="mk-display mx-auto max-w-[760px] text-center lg:!text-[52px] lg:!leading-[1.1]">
                Conçu pour le Mobile Money, de bout en bout
            </h2>
        </div>

        <div class="mt-14 lg:mt-20">
            <div class="mk-rule"></div>
            <div class="mk-container">
                <ul class="grid grid-cols-2 lg:grid-cols-4" @pointerleave="resume">
                    <li v-for="(fact, index) in FACTS" :key="fact.value" class="relative px-4 py-8 text-center lg:py-10"
                        @pointerenter="focus(index)">
                        <span class="absolute top-[-1px] right-4 left-4 h-px origin-left bg-[var(--mk-ink)] transition-transform duration-700"
                            :style="{ transform: `scaleX(${index === active ? 1 : 0})`, transitionTimingFunction: 'var(--mk-ease)' }" aria-hidden="true"></span>
                        <p class="text-[34px] font-[380] tracking-[-0.03em] transition-colors duration-500 lg:text-[40px]"
                            :class="index === active ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-quiet)]'">{{ fact.value }}</p>
                        <p class="mx-auto mt-2 max-w-[220px] text-[15px] leading-[1.45] transition-colors duration-500"
                            :class="index === active ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-muted)]'">{{ fact.label }}</p>
                    </li>
                </ul>
            </div>
            <div class="mk-rule"></div>
        </div>

        <div ref="raysRef" class="relative h-[260px] transition-colors duration-700 sm:h-[340px] lg:h-[420px]"
            :class="night ? 'bg-[var(--mk-dark)]' : 'mk-rays-light'">
            <LightRays :dark="night" />
            <div class="mk-container pointer-events-none absolute inset-x-0 top-6 flex justify-end">
                <button type="button" class="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-[4px] ring-1 transition-colors"
                    :class="night ? 'bg-white/10 text-white ring-white/20 hover:bg-white/20' : 'bg-white text-[var(--mk-brand)] ring-[var(--mk-border)] hover:bg-[var(--mk-brand-25)]'"
                    :aria-label="night ? 'Afficher l’illustration en clair' : 'Afficher l’illustration en sombre'" :aria-pressed="night"
                    @click="night = !night">
                    <component :is="night ? Moon : Sun" :size="17" :stroke-width="1.8" />
                </button>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Moon, Sun } from 'lucide-vue-next'
import LightRays from '../visuals/LightRays.vue'
import { countryOptions } from '../../../data/merchantApps'
import { prefersReducedMotion, vReveal } from '../reveal'

// Caractéristiques vérifiées dans le code (pas de volumes ni de clients revendiqués)
const FACTS = [
    { value: String(countryOptions.length), label: 'pays configurables pour vos applications' },
    { value: 'XAF · XOF', label: 'les deux francs CFA pris en charge' },
    { value: '15 min', label: 'durée de vie d’un token d’accès à l’API' },
    { value: '6', label: 'tentatives au maximum pour livrer un webhook' },
]

const active = ref(0)
const night = ref(false)
const raysRef = ref<HTMLElement | null>(null)
let timer: ReturnType<typeof setInterval> | undefined

function start() {
    if (prefersReducedMotion()) return
    clearInterval(timer)
    timer = setInterval(() => (active.value = (active.value + 1) % FACTS.length), 3_200)
}

function focus(index: number) {
    clearInterval(timer)
    active.value = index
}

const resume = () => start()

onMounted(start)
onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
.mk-rays-light {
    background: radial-gradient(70% 120% at 50% 100%, #dcd2ff 0%, #eef0ff 45%, var(--mk-bg-soft) 75%);
}
</style>
