<template>
    <label class="flex items-center gap-2 px-3 py-2.5 rounded-xs border transition-colors"
        :class="disabled ? 'bg-[var(--color-background)] border-default cursor-not-allowed' : 'bg-white border-default focus-within:border-[var(--color-primary)]'">
        <LucidIcon v-if="icon" :name="icon as any" :size="14" class="text-light shrink-0" />
        <input :type="type" :value="modelValue"
            @input="$emit('update:modelValue', type === 'number' ? Number(($event.target as HTMLInputElement).value) : ($event.target as HTMLInputElement).value)"
            :placeholder="placeholder" :maxlength="maxlength" :disabled="disabled" :readonly="readonly"
            class="flex-1 min-w-0 text-xs text-main placeholder:text-light placeholder:text-xs outline-none bg-transparent disabled:cursor-not-allowed" />
    </label>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

withDefaults(defineProps<{
    modelValue: string | number
    type?: string
    icon?: string
    placeholder?: string
    maxlength?: number
    disabled?: boolean
    readonly?: boolean
}>(), {
    type: 'text',
    disabled: false,
    readonly: false,
})

defineEmits<{ 'update:modelValue': [value: string | number] }>()
</script>
