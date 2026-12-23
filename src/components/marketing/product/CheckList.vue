<template>
    <ul class="space-y-2.5">
        <li v-for="item in items" :key="item" class="flex gap-2.5 text-[15px] leading-[1.55]"
            :class="dark ? 'text-[var(--mk-dark-text)]' : 'text-[var(--mk-text)]'">
            <span class="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full"
                :class="dark ? 'bg-[rgba(169,145,247,0.16)] text-[var(--mk-brand-300)]' : 'bg-[var(--mk-brand-50)] text-[var(--mk-brand)]'">
                <Check :size="12" :stroke-width="2.5" />
            </span>
            <span>{{ item }}</span>
        </li>
    </ul>
</template>

<script setup lang="ts">
import { Check } from 'lucide-vue-next'
defineProps<{ items: string[], dark?: boolean }>()
</script>
