<template>
    <label class="flex items-center gap-2 select-none" :class="disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'">
        <span class="relative w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors"
            :class="isChecked ? 'border-primary' : 'bg-white border-default'">
            <input type="radio" :name="name" :value="value" :checked="isChecked" :disabled="disabled"
                @change="$emit('update:modelValue', value)"
                class="absolute inset-0 w-full h-full opacity-0 m-0 cursor-pointer disabled:cursor-not-allowed" />
            <span v-if="isChecked" class="w-2 h-2 rounded-full bg-primary pointer-events-none"></span>
        </span>
        <span class="text-xs font-medium text-main truncate">
            <slot>{{ label }}</slot>
        </span>
    </label>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{
    modelValue: string
    value: string
    name?: string
    label?: string
    disabled?: boolean
}>(), {
    disabled: false,
})

defineEmits<{ 'update:modelValue': [value: string] }>()

const isChecked = computed(() => props.modelValue === props.value)
</script>
