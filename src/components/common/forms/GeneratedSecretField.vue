<template>
    <div class="flex flex-col gap-1.5">
        <span class="text-xs font-semibold text-light">{{ label }}</span>
        <div class="flex items-center justify-between gap-2 bg-[var(--color-background)] border border-default rounded-xs px-3 py-2.5">
            <span class="font-mono text-xs text-muted truncate">{{ revealed ? value : masked }}</span>
            <div class="flex items-center gap-1 shrink-0">
                <button type="button" @click="revealed = !revealed" class="text-light hover:text-main p-1 rounded-xs cursor-pointer">
                    <LucidIcon :name="revealed ? 'EyeOff' : 'Eye'" :size="14" />
                </button>
                <button type="button" @click="copy" class="text-light hover:text-main p-1 rounded-xs cursor-pointer">
                    <LucidIcon :name="copied ? 'CircleCheck' : 'Copy'" :size="14" :class="copied ? 'text-success' : ''" />
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

const props = defineProps<{
    label: string
    value: string
}>()

const revealed = ref(false)
const copied = ref(false)

const masked = computed(() => {
    if (props.value.length <= 14) return '•'.repeat(12)
    return `${props.value.slice(0, 10)}${'•'.repeat(10)}${props.value.slice(-4)}`
})

async function copy() {
    await navigator.clipboard?.writeText(props.value)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
}
</script>
