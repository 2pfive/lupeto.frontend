<template>
    <!-- Hero de page produit : texte à gauche, visuel à droite qui chevauche la bande diagonale -->
    <section class="relative overflow-hidden">
        <div class="absolute inset-x-0 bottom-0 h-[300px] md:h-[420px] lg:h-[520px]">
            <DiagonalBand />
        </div>
        <div class="mk-container relative grid gap-12 pt-14 md:pt-20 lg:pt-24"
            :class="stacked ? 'pb-[120px] md:pb-[160px] lg:gap-16 lg:pb-[200px]' : 'pb-[200px] md:pb-[320px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-end lg:gap-10 lg:pb-[400px]'">
            <div :class="stacked ? 'grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16' : ''">
                <div>
                    <p v-if="eyebrow" class="mk-hero-in inline-flex items-center gap-2 rounded-full bg-[var(--mk-brand-25)] px-3 py-1 text-[13px] font-[500] text-[var(--mk-ink)] ring-1 ring-[var(--mk-brand-100)]"
                        style="--d: 0ms">
                        <span class="h-1.5 w-1.5 rounded-full bg-[var(--mk-green)]"></span>{{ eyebrow }}
                    </p>
                    <h1 class="mk-display mk-hero-in mt-6" style="--d: 80ms">
                        {{ title }}<template v-if="tone">{{ ' ' }}<span class="mk-tone">{{ tone }}</span></template>
                    </h1>
                </div>
                <div>
                    <p v-if="lead" class="mk-lead mk-hero-in max-w-[540px]" :class="stacked ? '' : 'mt-6'" style="--d: 140ms">{{ lead }}</p>
                    <div class="mk-hero-in mt-9 flex flex-col gap-2 sm:flex-row sm:items-center" style="--d: 200ms">
                        <slot name="actions" />
                    </div>
                </div>
            </div>
            <div class="mk-hero-in relative z-10" style="--d: 260ms">
                <slot name="visual" />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import DiagonalBand from './DiagonalBand.vue'

defineProps<{ eyebrow?: string, title: string, tone?: string, lead?: string, stacked?: boolean }>()
</script>

<style scoped>
.mk-hero-in {
    animation: mk-hero-in 900ms var(--mk-ease) both;
    animation-delay: var(--d, 0ms);
}

@keyframes mk-hero-in {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: none; }
}
</style>
