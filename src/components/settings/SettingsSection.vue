<template>
    <section class="flex flex-col gap-3" :aria-labelledby="id">
        <header class="flex items-start justify-between gap-4 pb-2.5 border-b border-default">
            <div class="flex flex-col gap-1 min-w-0">
                <h2 :id="id" class="text-[15px] font-bold text-main">{{ title }}</h2>
                <p v-if="description" class="text-xs text-muted leading-relaxed max-w-2xl">{{ description }}</p>
            </div>
            <div v-if="$slots.actions" class="shrink-0 flex items-center gap-2"><slot name="actions" /></div>
        </header>
        <slot />
    </section>
</template>

<script setup lang="ts">
import { useId } from 'vue';

defineProps<{ title: string; description?: string }>()
const id = useId()
</script>
