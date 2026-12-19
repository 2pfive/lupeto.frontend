import { defineStore } from 'pinia';
import { ref } from 'vue';
import { NotificationService } from '../services/notifications';

/** Compteur de notifications non lues, partagé entre la barre de navigation et la page. */
export const useNotificationStore = defineStore('notifications', () => {
    const unread = ref(0);

    async function refresh() {
        try {
            unread.value = (await NotificationService.list()).data.unread;
        } catch {
            // information d'appoint : son échec ne doit rien bloquer
        }
    }

    return { unread, refresh };
});
