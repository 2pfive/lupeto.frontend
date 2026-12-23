<template>
    <component :is="tag" v-bind="attrs" class="group mk-btn" :class="[`mk-btn--${variant}`, `mk-btn--${size}`, { 'mk-btn--block': block }]">
        <slot />
        <MkArrow v-if="arrow" />
    </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import MkArrow from './MkArrow.vue'

const props = withDefaults(defineProps<{
    to?: RouteLocationRaw
    href?: string
    variant?: 'primary' | 'secondary' | 'white' | 'dark-outline'
    size?: 'md' | 'lg'
    arrow?: boolean
    block?: boolean
    type?: 'button' | 'submit'
}>(), { variant: 'primary', size: 'lg', arrow: false, block: false, type: 'button' })

const tag = computed(() => props.to ? RouterLink : props.href ? 'a' : 'button')
const attrs = computed(() => {
    if (props.to) return { to: props.to }
    if (props.href) {
        const external = /^https?:|\.pdf$/.test(props.href)
        return { href: props.href, ...(external ? { target: '_blank', rel: 'noopener' } : {}) }
    }
    return { type: props.type }
})
</script>

<style scoped>
.mk-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    border-radius: 4px;
    border: 1px solid transparent;
    font-weight: 500;
    letter-spacing: -0.005em;
    transition: background-color 150ms var(--mk-ease), border-color 150ms var(--mk-ease), color 150ms var(--mk-ease), box-shadow 150ms var(--mk-ease);
}

.mk-btn:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--mk-brand-200);
}

.mk-btn--md {
    height: 40px;
    padding-inline: 16px;
    font-size: 15px;
}

.mk-btn--lg {
    height: 48px;
    padding-inline: 24px;
    font-size: 16px;
}

.mk-btn--block {
    width: 100%;
}

.mk-btn--primary {
    background: var(--mk-brand);
    color: #fff;
}

.mk-btn--primary:hover {
    background: var(--mk-brand-hover);
}

.mk-btn--secondary {
    background: #fff;
    border-color: var(--mk-brand-200);
    color: var(--mk-brand);
}

.mk-btn--secondary:hover {
    background: var(--mk-brand-25);
    border-color: var(--mk-brand-300);
}

.mk-btn--white {
    background: #fff;
    color: var(--mk-brand);
}

.mk-btn--white:hover {
    background: var(--mk-brand-50);
}

.mk-btn--dark-outline {
    background: transparent;
    border-color: rgba(169, 145, 247, 0.55);
    color: #fff;
}

.mk-btn--dark-outline:hover {
    background: rgba(169, 145, 247, 0.12);
    border-color: var(--mk-brand-300);
}
</style>
