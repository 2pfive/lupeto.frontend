<template>
    <section :id="id" class="scroll-mt-4 flex flex-col gap-3">
        <h2 class="text-lg font-extrabold text-main" :class="subtle ? '' : 'pb-2 border-b border-default'">{{ title }}</h2>
        <slot />
    </section>
</template>

<script setup lang="ts">
defineProps<{
    id: string
    title: string
    subtle?: boolean
}>()
</script>
