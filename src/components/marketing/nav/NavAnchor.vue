<template>
    <RouterLink v-if="link.to" :to="link.to" v-bind="$attrs"><slot /></RouterLink>
    <a v-else :href="link.href" target="_blank" rel="noopener" v-bind="$attrs"><slot /></a>
</template>

<script setup lang="ts">
import type { NavLink } from './navigation'
defineOptions({ inheritAttrs: false })
defineProps<{ link: NavLink }>()
</script>
