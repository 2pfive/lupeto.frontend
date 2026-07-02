<template>
    <button @click="handleClick"
        class="bg-primary flex items-center justify-center text-white text-xs font-bold cursor-pointer py-[0.7rem] px-[0.8rem] rounded-md transition-all duration-200 hover:scale-102 active:scale-98"
        :class="{ 'bg-gold text-primary hover:bg-gold-light': secondary }">
        {{ label }}
    </button>
</template>

<script setup lang="ts">
import { useModalStore } from '../../../stores/modal';

const props = withDefaults(defineProps < {
    label: string,
    secondary?: boolean
} > (), {
    secondary: false
})

const emit = defineEmits < {
    'click': []
} > ()

const modalStore = useModalStore();

const handleClick = () => {
    modalStore.open();
    emit('click');
}
</script>