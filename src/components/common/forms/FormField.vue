<template>
    <div class="flex flex-col gap-1.5" :class="wrapperClass">
        <span v-if="label" class="text-xs font-semibold text-main flex items-center gap-1">
            {{ label }}
            <span v-if="required" class="text-error">*</span>
        </span>
        <slot />
        <span v-if="helper" class="text-[11px] text-primary">{{ helper }}</span>
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
    label?: string
    required?: boolean
    helper?: string
    wrapperClass?: string
}>(), {})
</script>
