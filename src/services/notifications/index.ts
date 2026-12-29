import api from "../api";
import { request } from "../api/request";

export interface WorkspaceNotification {
    id: string;
    category: string;
    title: string;
    message: string;
    link: string | null;
    created_at: string;
    read: boolean;
}

export interface NotificationPage {
    items: WorkspaceNotification[];
    total: number;
    unread: number;
    page: number;
    page_size: number;
}

export interface NotificationSettings {
    /** Seul le propriétaire du workspace peut modifier le partage. */
    editable: boolean;
    categories: { category: string; label: string; shared: boolean }[];
}

export interface ProductionRequest {
    id: string;
    requested_by: string;
    created_at: string;
    application: { id: string; name: string; code: string };
}

export const NotificationService = {
    list: (page = 1) => request<NotificationPage>(
        "Impossible de charger les notifications",
        () => api.get(`/notification/client/notifications?page=${page}`)
    ),
    markRead: (id: string) => request(
        "Impossible de marquer la notification comme lue",
        () => api.patch(`/notification/client/notifications/${id}/read`)
    ),
    markAllRead: () => request(
        "Impossible de marquer les notifications comme lues",
        () => api.patch(`/notification/client/notifications/read-all`)
    ),
    remove: (id: string) => request(
        "Impossible de supprimer la notification",
        () => api.delete(`/notification/client/notifications/${id}`)
    ),
    getSettings: () => request<NotificationSettings>(
        "Impossible de charger les réglages",
        () => api.get(`/notification/client/notification-settings`)
    ),
    updateSetting: (category: string, shared: boolean) => request(
        "Impossible d'enregistrer le réglage",
        () => api.put(`/notification/client/notification-settings`, { category, shared })
    ),
    listProductionRequests: (workspaceId: string) => request<ProductionRequest[]>(
        "Impossible de charger les demandes de mise en production",
        () => api.get(`/applications/workspaces/${workspaceId}/production-requests`)
    ),
    decideProductionRequest: (id: string, decision: 'approve' | 'reject', comment?: string) => request(
        "Impossible de traiter la demande",
        () => api.post(`/applications/production-requests/${id}/${decision}`, { comment })
    ),
};
