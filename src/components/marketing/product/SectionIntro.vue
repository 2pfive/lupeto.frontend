<template>
    <!-- Ouverture de section : sur-titre violet, titre, texte, lien ; chiffre clé en marge -->
    <div class="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
        <div v-reveal>
            <p v-if="eyebrow" class="text-[15px] font-[500]" :class="dark ? 'text-[var(--mk-brand-300)]' : 'text-[var(--mk-brand)]'">{{ eyebrow }}</p>
            <h2 class="mk-h2 mt-3 max-w-[720px]">
                {{ title }}<template v-if="tone">{{ ' ' }}<span class="mk-tone">{{ tone }}</span></template>
            </h2>
            <div v-if="$slots.default" class="mk-body mt-5 max-w-[680px] text-[17px]"><slot /></div>
            <div v-if="$slots.action" class="mt-6"><slot name="action" /></div>
        </div>
        <div v-if="stat" v-reveal="120" class="lg:pt-14">
            <div class="border-l pl-4" :class="dark ? 'border-[var(--mk-brand-300)]' : 'border-[var(--mk-brand)]'">
                <p class="text-[26px] font-[400] leading-none tracking-[-0.02em]"
                    :class="dark ? 'text-[var(--mk-brand-300)]' : 'text-[var(--mk-brand)]'">{{ stat.value }}</p>
                <p class="mt-2.5 max-w-[240px] text-[15px] leading-[1.55]" :class="dark ? 'text-[var(--mk-dark-muted)]' : 'text-[var(--mk-muted)]'">{{ stat.label }}</p>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { vReveal } from '../reveal'
defineProps<{ eyebrow?: string, title: string, tone?: string, stat?: { value: string, label: string }, dark?: boolean }>()
</script>
