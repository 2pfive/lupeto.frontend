<template>
    <!-- Carrousel de cartes : défilement natif à aimantation, flèches précédent / suivant -->
    <div>
        <div class="flex items-end justify-between gap-6">
            <h3 v-reveal class="mk-h3">{{ title }}</h3>
            <div class="hidden shrink-0 gap-2 sm:flex">
                <button type="button" class="mk-carousel-btn" :disabled="atStart" aria-label="Cartes précédentes" @click="go(-1)">
                    <ArrowLeft :size="16" />
                </button>
                <button type="button" class="mk-carousel-btn" :disabled="atEnd" aria-label="Cartes suivantes" @click="go(1)">
                    <ArrowRight :size="16" />
                </button>
            </div>
        </div>
        <div ref="trackRef" class="mk-carousel-track mt-8 -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-8 sm:-mx-6 sm:scroll-px-6 sm:px-6 min-[1100px]:-mx-4 min-[1100px]:scroll-px-0 min-[1100px]:px-0"
            tabindex="0" :aria-label="title" @scroll.passive="sync">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { vReveal, prefersReducedMotion } from '../reveal'

defineProps<{ title: string }>()

const trackRef = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
let observer: ResizeObserver | undefined

function sync() {
    const el = trackRef.value
    if (!el) return
    atStart.value = el.scrollLeft <= 4
    atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
}

function go(direction: number) {
    const el = trackRef.value
    if (!el) return
    const card = el.firstElementChild as HTMLElement | null
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8
    el.scrollBy({ left: direction * step, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

onMounted(() => {
    sync()
    if (trackRef.value) {
        observer = new ResizeObserver(sync)
        observer.observe(trackRef.value)
    }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.mk-carousel-track {
    scrollbar-width: none;
}

.mk-carousel-track::-webkit-scrollbar {
    display: none;
}

.mk-carousel-track:focus-visible {
    outline: 2px solid var(--mk-brand);
    outline-offset: 2px;
}

.mk-carousel-btn {
    display: inline-flex;
    height: 32px;
    width: 32px;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    background: var(--mk-brand-50);
    color: var(--mk-brand);
    transition: background-color 0.2s var(--mk-ease), color 0.2s var(--mk-ease), opacity 0.2s;
}

.mk-carousel-btn:hover:not(:disabled) {
    background: var(--mk-brand);
    color: #fff;
}

.mk-carousel-btn:disabled {
    background: transparent;
    color: var(--mk-quiet);
    box-shadow: inset 0 0 0 1px var(--mk-border);
    cursor: default;
}
</style>
