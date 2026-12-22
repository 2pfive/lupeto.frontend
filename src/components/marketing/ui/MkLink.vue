<template>
    <component :is="to ? RouterLink : 'a'" v-bind="to ? { to } : linkAttrs"
        class="group inline-flex items-center font-medium text-[var(--mk-brand)] transition-colors hover:text-[var(--mk-ink)]"
        :class="dark ? '!text-[var(--mk-brand-300)] hover:!text-white' : ''">
        <slot />
        <MkArrow />
    </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import MkArrow from './MkArrow.vue'

const props = defineProps<{ to?: RouteLocationRaw, href?: string, dark?: boolean }>()
const linkAttrs = computed(() => {
    const external = props.href && /^https?:|\.pdf$/.test(props.href)
    return { href: props.href, ...(external ? { target: '_blank', rel: 'noopener' } : {}) }
})
</script>
