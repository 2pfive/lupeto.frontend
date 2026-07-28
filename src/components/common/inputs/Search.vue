<template>
    <label
        class="flex items-center gap-2 w-64 px-3 py-1.5 rounded-xs border border-[var(--color-border)] text-light focus-within:border-[var(--color-primary)] transition-colors">
        <LucidIcon name="Search" :size="14" class="shrink-0"></LucidIcon>
        <input type="text" placeholder="Rechercher..."
            class="flex-1 min-w-0 text-sm text-main placeholder:text-light placeholder:text-xs outline-none">
        <kbd
            class="shrink-0 text-[9px] font-semibold flex items-center text-light border border-default rounded-xs px-1.5 py-0.5 leading-none">
            ⌘K
        </kbd>
    </label>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';
</script>