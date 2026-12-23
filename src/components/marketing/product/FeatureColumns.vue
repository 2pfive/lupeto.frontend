<template>
    <!-- Colonnes d'atouts : icône, titre souligné d'un trait de marque à gauche, texte -->
    <div class="grid gap-x-8 gap-y-12 sm:grid-cols-2" :class="items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'">
        <div v-for="(item, index) in items" :key="item.title" v-reveal="index * 70">
            <MkIconTile :icon="item.icon" :dark="dark" />
            <h3 class="mk-feature-title mt-6 text-[16px] font-[500]" :class="dark ? 'text-white' : 'text-[var(--mk-ink)]'">{{ item.title }}</h3>
            <p class="mt-2 text-[15px] leading-[1.6]" :class="dark ? 'text-[var(--mk-dark-muted)]' : 'text-[var(--mk-muted)]'">{{ item.text }}</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import MkIconTile from '../ui/MkIconTile.vue'
import { vReveal } from '../reveal'

export interface FeatureItem { icon: Component, title: string, text: string }
defineProps<{ items: FeatureItem[], dark?: boolean }>()
</script>

<style scoped>
.mk-feature-title {
    position: relative;
}

.mk-feature-title::before {
    content: '';
    position: absolute;
    left: -16px;
    top: 3px;
    bottom: 3px;
    width: 1px;
    background: var(--mk-brand);
}

@media (max-width: 1099px) {
    .mk-feature-title::before {
        display: none;
    }
}
</style>
