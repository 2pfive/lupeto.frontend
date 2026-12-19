<template>
    <label class="flex items-center gap-2 select-none" :class="disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'">
        <span class="relative w-4 h-4 shrink-0 rounded-[4px] border flex items-center justify-center transition-colors"
            :class="modelValue ? 'bg-primary border-primary' : 'bg-white border-default'">
            <input type="checkbox" :checked="modelValue" :disabled="disabled"
                @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
                class="absolute inset-0 w-full h-full opacity-0 m-0 cursor-pointer disabled:cursor-not-allowed" />
            <LucidIcon v-if="modelValue" name="Check" :size="11" class="text-white pointer-events-none" />
        </span>
        <span class="text-xs font-medium text-main truncate">
            <slot>{{ label }}</slot>
        </span>
    </label>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

withDefaults(defineProps<{
    modelValue: boolean
    label?: string
    disabled?: boolean
}>(), {
    disabled: false,
})

defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
