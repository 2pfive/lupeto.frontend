<template>
    <div class="overflow-hidden rounded-[8px] bg-white ring-1 ring-[rgba(19,14,55,0.08)]" :class="shadow ? 'mk-shadow' : ''">
        <div class="flex h-8 items-center gap-3 border-b border-[var(--mk-border-soft)] bg-[var(--mk-bg-soft)] px-3">
            <span class="flex gap-1.5" aria-hidden="true">
                <span v-for="i in 3" :key="i" class="h-2 w-2 rounded-full bg-[#dcd9ea]"></span>
            </span>
            <span class="mx-auto flex h-5 max-w-[60%] flex-1 items-center justify-center gap-1 truncate rounded-full bg-white px-3 text-[10.5px] text-[var(--mk-muted)] ring-1 ring-[var(--mk-border-soft)]">
                <Lock :size="9" :stroke-width="2.4" /> {{ url }}
            </span>
            <span class="w-[42px]"></span>
        </div>
        <slot />
    </div>
</template>

<script setup lang="ts">
import { Lock } from 'lucide-vue-next'
withDefaults(defineProps<{ url: string, shadow?: boolean }>(), { shadow: true })
</script>
