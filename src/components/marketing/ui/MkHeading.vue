<template>
    <!-- Titre en deux tons : la première phrase en encre, la suite plus discrète -->
    <component :is="as" v-reveal :class="[sizeClass, center ? 'mx-auto text-center' : '']">
        <slot name="title" /><template v-if="$slots.default">{{ ' ' }}<span class="mk-tone"><slot /></span></template>
    </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { vReveal } from '../reveal'

const props = withDefaults(defineProps<{
    as?: string
    size?: 'display' | 'h2' | 'h3' | 'h4'
    center?: boolean
}>(), { as: 'h2', size: 'h2', center: false })

const sizeClass = computed(() => `mk-${props.size}`)
</script>
