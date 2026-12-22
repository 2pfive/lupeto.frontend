<template>
    <!-- Carte produit : titre, bouton « agrandir », illustration qui occupe le bas de la carte -->
    <article class="mk-feature group/card relative flex cursor-pointer flex-col overflow-hidden rounded-[6px] border border-[var(--mk-border)] bg-white"
        @click="$emit('expand')">
        <div class="relative z-10 flex items-start justify-between gap-6 p-6 lg:p-8">
            <h3 class="mk-h3 max-w-[560px]">{{ title }}</h3>
            <button type="button" class="mk-feature__open flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[var(--mk-brand-50)] text-[var(--mk-brand)] transition-colors"
                :aria-label="`En savoir plus : ${title}`" @click.stop="$emit('expand')">
                <Maximize2 :size="15" :stroke-width="2" class="-scale-x-100" />
            </button>
        </div>
        <div class="relative flex-1">
            <slot />
        </div>
    </article>
</template>

<script setup lang="ts">
import { Maximize2 } from 'lucide-vue-next'
defineProps<{ title: string }>()
defineEmits<{ expand: [] }>()
</script>

<style scoped>
.mk-feature {
    transition: transform 400ms var(--mk-ease), box-shadow 400ms var(--mk-ease), border-color 400ms var(--mk-ease);
}

.mk-feature:hover {
    transform: scale(1.006);
    border-color: var(--mk-brand-100);
    box-shadow: 0 30px 60px -30px rgba(19, 14, 55, 0.18);
}

.mk-feature:hover .mk-feature__open,
.mk-feature__open:focus-visible {
    background: var(--mk-brand);
    color: #fff;
}

.mk-feature__open:focus-visible {
    outline: 2px solid var(--mk-brand-300);
    outline-offset: 2px;
}
</style>
