<template>
    <div class="flex max-w-[760px] gap-3 rounded-[6px] border px-4 py-3.5 text-[15px] leading-[1.6]"
        :class="tone === 'warning' ? 'border-[#f6d9b0] bg-[#fffaf2] text-[#6b4a1c]' : 'border-[var(--mk-brand-100)] bg-[var(--mk-brand-25)] text-[var(--mk-text)]'"
        :role="tone === 'warning' ? 'note' : undefined">
        <component :is="tone === 'warning' ? TriangleAlert : Info" :size="18" class="mt-[3px] shrink-0"
            :class="tone === 'warning' ? 'text-[#c27a12]' : 'text-[var(--mk-brand)]'" aria-hidden="true" />
        <div class="min-w-0"><slot /></div>
    </div>
</template>

<script setup lang="ts">
import { Info, TriangleAlert } from 'lucide-vue-next'
withDefaults(defineProps<{ tone?: 'info' | 'warning' }>(), { tone: 'info' })
</script>
