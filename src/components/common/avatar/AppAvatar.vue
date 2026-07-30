<template>
    <div class="w-15 h-15 rounded-xs p-2 text-xs text-white flex flex-col items-center justify-center gap-0.5 shrink-0"
        :class="gradient">
        <LucidIcon :name="icon as any" :size="22" />
        <span class="font-bold text-[10px] text-center leading-tight line-clamp-2">{{ nom }}</span>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

defineProps<{
    nom: string
    icon: string
    gradient: string
}>()
</script>
