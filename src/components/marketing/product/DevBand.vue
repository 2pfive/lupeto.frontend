<template>
    <!-- Bande sombre « développeurs » des pages produit : argumentaire à gauche, éditeur de code à droite -->
    <section class="mk-dark relative overflow-hidden py-20 lg:py-[120px]">
        <div class="mk-dev-glow pointer-events-none absolute inset-0" aria-hidden="true"></div>
        <div class="mk-container relative grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center lg:gap-16">
            <div v-reveal>
                <p class="text-[15px] font-[500] text-[var(--mk-brand-300)]">{{ eyebrow }}</p>
                <h2 class="mk-h2 mt-3">{{ title }}<template v-if="tone">{{ ' ' }}<span class="mk-tone">{{ tone }}</span></template></h2>
                <CheckList class="mt-8" :items="checks" dark />
                <div class="mt-9 flex flex-col gap-2 sm:flex-row">
                    <slot name="actions" />
                </div>
            </div>
            <div v-reveal="120" class="h-[420px] overflow-hidden rounded-[6px] bg-[var(--mk-dark-2)] ring-1 ring-[var(--mk-dark-border)]">
                <slot name="code"><CodeEditor /></slot>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import CheckList from './CheckList.vue'
import CodeEditor from '../ui/CodeEditor.vue'
import { vReveal } from '../reveal'

defineProps<{ eyebrow: string, title: string, tone?: string, checks: string[] }>()
</script>

<style scoped>
.mk-dev-glow {
    background:
        radial-gradient(50% 60% at 90% 10%, rgba(139, 104, 242, 0.22), transparent 70%),
        radial-gradient(40% 50% at 0% 100%, rgba(236, 72, 153, 0.12), transparent 70%);
}
</style>
