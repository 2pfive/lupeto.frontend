<template>
    <nav class="bg-white border border-default rounded-xs p-3 flex flex-col gap-1" aria-label="Sommaire du guide">
        <span class="text-[10px] font-bold text-light uppercase tracking-wide px-2 pb-1">Sommaire</span>
        <button v-for="section in sections" :key="section.id" type="button" @click="$emit('select', section.id)"
            class="text-left text-xs px-2 py-1.5 rounded-xs border-l-2 cursor-pointer transition-colors"
            :class="section.id === activeId
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-primary font-semibold'
                : 'border-transparent text-muted hover:text-main hover:bg-[var(--color-surface-hover)]'">
            {{ section.title }}
        </button>
    </nav>
</template>

<script setup lang="ts">
import type { GuideSectionMeta } from '../../data/apiGuide';

defineProps<{
    sections: GuideSectionMeta[]
    activeId: string
}>()

defineEmits<{ select: [id: string] }>()
</script>
