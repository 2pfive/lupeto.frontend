<template>
    <div class="inline-flex items-center gap-1 bg-white border border-default p-1 rounded-sm w-fit">
        <button v-for="tab in tabs" :key="tab.value" type="button" @click="emit('update:modelValue', tab.value)"
            class="px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer transition-colors"
            :class="modelValue === tab.value ? 'bg-primary text-white shadow-popup' : 'text-muted hover:text-main'">
            {{ tab.label }}
            <span v-if="tab.badge" class="ml-1 text-[10px] font-bold"
                :class="modelValue === tab.value ? 'text-white/80' : 'text-warning'">{{ tab.badge }}</span>
        </button>
    </div>
</template>

<script setup lang="ts" generic="T extends string">
defineProps<{
    modelValue: T
    tabs: { value: T; label: string; badge?: number }[]
}>()

const emit = defineEmits<{ 'update:modelValue': [value: T] }>()
</script>
