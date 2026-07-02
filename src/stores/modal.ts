import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useModalStore = defineStore('modal', () => {
    const isOpen = ref(false);
    const message = ref("Notre plateforme est actuellement en cours de finalisation pour vous offrir la meilleure expérience d'investissement possible en Afrique francophone.");

    const open = (customMessage?: string) => {
        if (customMessage) {
            message.value = customMessage;
        }
        isOpen.value = true;
    };

    const close = () => {
        isOpen.value = false;
    };

    return {
        isOpen,
        message,
        open,
        close
    };
});