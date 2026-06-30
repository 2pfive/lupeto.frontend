<template>
    <button @click="emit('click')"
        class="bg-primary flex items-center justify-center text-white text-xs font-bold cursor-pointer py-[0.7rem] px-[0.8rem] rounded-md"
        :class="{ 'bg-gold text-primary': secondary }">
        {{ label }}
    </button>
</template>

<script setup lang="ts">
withDefaults(defineProps < {
    label: string,
    secondary?: boolean
} > (), {
    secondary: false
})

const emit = defineEmits < {
    'click': []
} > ()

</script>
