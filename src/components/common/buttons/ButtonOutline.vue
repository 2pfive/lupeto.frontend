<template>
    <button type="button" :disabled="disabled" @click="emit('click')"
        class="text-xs font-semibold text-primary border flex items-center gap-2 p-2 rounded-xs bg-black/2 hover:bg-black/4 cursor-pointer border-(--color-border) disabled:opacity-40 disabled:cursor-not-allowed">
        <slot />
    </button>
</template>

<script setup lang="ts">

defineProps<{ disabled?: boolean }>()

const emit = defineEmits<{
    'click': []
}>()

</script>
