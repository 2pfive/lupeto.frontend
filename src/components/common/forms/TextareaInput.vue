<template>
    <div
        class="flex items-start gap-2 px-3 py-2.5 rounded-xs border border-default bg-white focus-within:border-[var(--color-primary)] transition-colors">
        <textarea :value="modelValue" @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
            :placeholder="placeholder" :rows="rows"
            class="flex-1 min-w-0 text-xs text-main placeholder:text-light placeholder:text-xs outline-none bg-transparent resize-none" />
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
    modelValue: string
    placeholder?: string
    rows?: number
}>(), {
    rows: 3,
})

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
