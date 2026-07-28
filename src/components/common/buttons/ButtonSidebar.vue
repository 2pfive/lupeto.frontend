<template>
  <RouterLink :to="{ name: path }" :disabled="!actived"
    class="flex w-full gap-2 p-2 font-semibold text-light text-xs px-4 rounded-xs items-center "
    :class="{ 'text-white  primary-color bg-gradient-brand': acitve, 'text-muted': !acitve, 'cursor-not-allowed': !actived }">
    <LucidIcon v-if="!notLucid" :name="icon as any" :stroke-width="2"></LucidIcon>
    <slot v-else ></slot>
    <span>{{ label }}</span>
  </RouterLink>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import LucidIcon from '../icon/LucidIcon.vue';
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  label: string,
  path: string,
  icon: string,
  actived?: boolean,
  notLucid?: boolean
}>(), {
  actived: true,
  notLucid: false
})

const route = useRoute()

const acitve = computed(() => props.path == route.name)

</script>