<template>
    <span class="rounded-full overflow-hidden shrink-0 inline-flex items-center justify-center bg-gradient-brand text-white font-bold select-none"
        :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${Math.round(size * 0.36)}px` }">
        <img v-if="src" :src="src" alt="" class="w-full h-full object-cover" />
        <template v-else>{{ initials }}</template>
    </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    src?: string | null
    firstname?: string
    lastname?: string
    size?: number
}>(), { size: 36 })

const initials = computed(() =>
    `${props.firstname?.trim().charAt(0) ?? ''}${props.lastname?.trim().charAt(0) ?? ''}`.toUpperCase() || '?'
)
</script>
