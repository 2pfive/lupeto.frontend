<template>
    <section :id="id" class="border-t border-[var(--mk-border-soft)] pt-12 first:border-t-0 first:pt-0">
        <p v-if="eyebrow" class="mb-2 text-[14px] font-[500] text-[var(--mk-brand)]">{{ eyebrow }}</p>
        <h2 class="mk-h3">{{ title }}</h2>
        <div class="mk-doc-flow mt-6 flex flex-col gap-5">
            <slot />
        </div>
    </section>
</template>

<script setup lang="ts">
defineProps<{ id: string, title: string, eyebrow?: string }>()
</script>
