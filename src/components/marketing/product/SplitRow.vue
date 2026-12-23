<template>
    <!-- Ligne texte + visuel, alternable -->
    <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div v-reveal :class="reverse ? 'lg:order-2' : ''">
            <p v-if="eyebrow" class="text-[15px] font-[500]" :class="dark ? 'text-[var(--mk-brand-300)]' : 'text-[var(--mk-brand)]'">{{ eyebrow }}</p>
            <h3 class="mk-h3 mt-3">{{ title }}</h3>
            <div class="mk-body mt-4"><slot /></div>
            <CheckList v-if="checks?.length" class="mt-6" :items="checks" :dark="dark" />
            <div v-if="$slots.action" class="mt-7"><slot name="action" /></div>
        </div>
        <div v-reveal="100" :class="reverse ? 'lg:order-1' : ''">
            <slot name="visual" />
        </div>
    </div>
</template>

<script setup lang="ts">
import CheckList from './CheckList.vue'
import { vReveal } from '../reveal'
defineProps<{ eyebrow?: string, title: string, checks?: string[], reverse?: boolean, dark?: boolean }>()
</script>
