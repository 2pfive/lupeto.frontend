<template>
    <button type="button" role="switch" :aria-checked="modelValue" :aria-label="label" :disabled="disabled"
        @click="$emit('update:modelValue', !modelValue)"
        class="relative w-9 h-5 shrink-0 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
        :class="modelValue ? 'bg-primary' : 'bg-[var(--color-border)]'">
        <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200"
            :class="modelValue ? 'translate-x-4' : 'translate-x-0'"></span>
    </button>
</template>

<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; disabled?: boolean }>()
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
