<template>
    <button type="button" @click="copy"
        class="flex items-center gap-2 text-[10px] font-semibold text-muted border border-default rounded-xs pl-3 pr-2.5 py-1 bg-white cursor-pointer hover:border-[var(--color-primary)] transition-colors">
        {{ code }}
        <LucidIcon :name="copied ? 'CircleCheck' : 'Copy'" :size="12" :class="copied ? 'text-success' : ''" />
    </button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

const props = defineProps<{
    code: string
}>()

const copied = ref(false)

async function copy() {
    await navigator.clipboard?.writeText(props.code)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
}
</script>
