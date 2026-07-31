<template>
    <button type="button" @click="emit('click')"
        class="text-xs font-semibold text-primary border flex items-center gap-2 p-2 rounded-xs bg-black/2 hover:bg-black/4 cursor-pointer border-(--color-border)">
        <slot />
    </button>
</template>

<script setup lang="ts">

const emit = defineEmits<{
    'click': []
}>()

</script>
