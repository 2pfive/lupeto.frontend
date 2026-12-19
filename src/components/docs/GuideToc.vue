<template>
    <nav class="flex flex-col gap-0.5" aria-label="Sommaire du guide">
        <span class="px-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-light">Sommaire</span>
        <button v-for="section in sections" :key="section.id" type="button" @click="$emit('select', section.id)"
            class="flex items-center gap-2 px-3 py-2 rounded-xs text-left text-xs font-semibold transition-colors cursor-pointer"
            :class="section.id === activeId
                ? 'bg-primary text-white'
                : 'text-muted hover:bg-[var(--color-surface-hover)] hover:text-main'"
            :aria-current="section.id === activeId ? 'true' : undefined">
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
