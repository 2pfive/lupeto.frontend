<template>
    <div
        class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xs border border-default bg-[var(--color-background)]">
        <span class="flex-1 min-w-0 text-xs text-muted font-mono truncate">{{ value }}</span>
        <button type="button" @click="copy" class="shrink-0 text-light hover:text-main cursor-pointer">
            <LucidIcon :name="copied ? 'CircleCheck' : 'Copy'" :size="14" :class="copied ? 'text-success' : ''" />
        </button>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

const props = defineProps<{
    value: string
}>()

const copied = ref(false)

async function copy() {
    await navigator.clipboard?.writeText(props.value)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
}
</script>
