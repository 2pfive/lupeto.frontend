<template>
    <div class="flex items-center gap-1.5">
        <span class="font-mono text-[11px] text-muted truncate">{{ revealed ? apiKey.fullKey : apiKey.maskedKey }}</span>
        <button type="button" @click="revealed = !revealed"
            class="text-light hover:text-main p-1 rounded-xs cursor-pointer shrink-0">
            <LucidIcon :name="revealed ? 'EyeOff' : 'Eye'" :size="13" />
        </button>
        <button type="button" @click="copy" class="text-light hover:text-main p-1 rounded-xs cursor-pointer shrink-0">
            <LucidIcon :name="copied ? 'CircleCheck' : 'Copy'" :size="13" :class="copied ? 'text-success' : ''" />
        </button>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import type { ApiKey } from '../../../data/merchantAppDetails';

const props = defineProps<{
    apiKey: ApiKey
}>()

const revealed = ref(false)
const copied = ref(false)

async function copy() {
    await navigator.clipboard?.writeText(revealed.value ? props.apiKey.fullKey : props.apiKey.maskedKey)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
}
</script>
