<template>
    <!-- Carte de carrousel : visuel en tête, titre, accroche, points clés -->
    <article class="mk-shadow flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-[6px] bg-white ring-1 ring-[var(--mk-border-soft)] sm:w-[440px] lg:w-[496px]">
        <div class="relative h-[260px] overflow-hidden bg-[var(--mk-bg-soft)] sm:h-[300px]">
            <slot name="visual" />
        </div>
        <div class="flex flex-1 flex-col p-7">
            <p v-if="step" class="mk-mono text-[12px] text-[var(--mk-brand)]">{{ step }}</p>
            <h4 class="mk-h4 mt-1">{{ title }}</h4>
            <p class="mt-2.5 text-[16px] leading-[1.6] text-[var(--mk-muted)]">{{ lead }}</p>
            <CheckList v-if="checks?.length" class="mt-5" :items="checks" />
        </div>
    </article>
</template>

<script setup lang="ts">
import CheckList from './CheckList.vue'
defineProps<{ title: string, lead: string, step?: string, checks?: string[] }>()
</script>
