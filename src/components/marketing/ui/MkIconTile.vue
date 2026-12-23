<template>
    <span class="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border"
        :class="dark ? 'border-[var(--mk-dark-border)] text-[var(--mk-brand-300)]' : 'border-[var(--mk-border)] bg-white text-[var(--mk-brand)]'">
        <component :is="icon" :size="20" :stroke-width="1.5" />
    </span>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
defineProps<{ icon: Component, dark?: boolean }>()
</script>
