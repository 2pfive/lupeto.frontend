import api from "../api";

export interface MerchantAppDTO {
    id: string;
    workspace_id?: string;
    name: string;
    code: string;
    description?: string;
    environment?: string | null;
    status?: string | null;
    created_at?: string;
    updated_at?: string;
    callback_url?: string;
    webhook_url?: string;
    timeout_seconds?: number;
    country_code: string;
    currency?: string;
    logo_url?: string;
    created_by: string;
    apiKeys?: ApiKeysDTO[];
    /** L'API renvoie bien `white_list` et `redirect_ursl` (orthographe du schéma backend). */
    white_list?: unknown[];
    redirect_ursl?: unknown[];
    audit_logs?: unknown[]
}

/** Droits accordés au workspace à la validation de sa demande marchande ; `limits` est null avant. */
export interface WorkspaceLimitsDTO {
    /** Applications en production, actives ou suspendues. */
    production_apps_used: number;
    limits: {
        max_production_apps: number;
        /** Entrées de whitelist par application en production. */
        max_whitelist_ips: number;
        /** Plus grande plage autorisée, en préfixe IPv4 (32 = adresses uniques). */
        min_cidr_prefix: number;
    } | null;
}

export interface ApiKeysDTO {
    id: string;
    key: string;
    environment: string;
    created_at?: string;
    revoked_at?: string;
    expires_at?: string;
    credential_name: string;
    last_usage?: string;
    secret?: string
}

export interface CreateMerchantAppDTO {
    workspace_id: string;
    name: string;
    description?: string;
    callback_url?: string;
    webhook_url?: string;
    timeout_seconds?: number;
    country_code: string;
    currency?: string;
    logo_url?: string;
}

/** Champs modifiables d'une application. Tous optionnels : seuls ceux fournis changent. */
export interface UpdateMerchantAppDTO {
    name?: string;
    description?: string;
    callback_url?: string;
    webhook_url?: string;
    timeout_seconds?: number;
    country_code?: string;
    currency?: string;
    logo_url?: string;
}

export interface CreateRedirectUrlDTO {
    url: string;
    type?: string;
}

export interface AddWhitelistIpDTO {
    ip_address: string;
    label?: string;
}

export interface UpdateWhitelistIpDTO {
    ip_address?: string;
    label?: string;
}

/** Résultat de GET /:id/configuration-status : prérequis techniques du passage en production. */
export interface ConfigurationStatusDTO {
    ready: boolean;
    errors: string[];
}

export type MerchantAppEnvironment = 'SANDBOX' | 'PRODUCTION'

/**
 * Exécute un appel API et normalise les erreurs en `{ message, status }`,
 * la forme attendue par les vues et les stores.
 */
async function request(fallbackMessage: string, call: () => Promise<{ data: any }>): Promise<any> {
    try {
        const response = await call()
        return response.data
    } catch (error: any) {
        if (error.response) {
            throw {
                message: error.response.data?.message || fallbackMessage,
                status: error.response.status
            };
        }

        if (error.request) {
            throw { message: "Serveur inaccessible", status: 0 };
        }

        throw error;
    }
}

export interface WebhookDelivery {
    id: string;
    application_id: string;
    payment_id: string;
    event_type: 'payment.completed' | 'payment.failed' | 'payment.expired';
    status: 'PENDING' | 'DELIVERED' | 'FAILED';
    attempts: number;
    url: string;
    last_http_status: number | null;
    last_error: string | null;
    /** Prochaine tentative, seulement pour un envoi en attente. */
    next_attempt_at: string | null;
    delivered_at: string | null;
    created_at: string;
    merchant_reference: string | null;
    amount: string | null;
    currency: string | null;
}

export interface WebhookDeliveriesPage {
    items: WebhookDelivery[];
    total: number;
    page: number;
    page_size: number;
    counts: Record<'PENDING' | 'DELIVERED' | 'FAILED', number>;
}

export interface WorkspaceAuditLog {
    id: number;
    action: string;
    created_at: string;
    performed_by: string;
    performed_type: string;
    ip_address: string | null;
    old_value: Record<string, any> | null;
    new_values: Record<string, any> | null;
    application: { id: string; name: string; code: string } | null;
}

export class MerchantAppService {

    // =====================================================
    // LECTURE
    // =====================================================

    static async getAll(workspace_id: string) {
        if (!workspace_id) throw new Error("Id du workspace absent")
        return request(
            "Échec lors de la récupération de la liste des applications",
            () => api.get(`/applications/all?workspace_id=${workspace_id}`)
        )
    }

    static async getById(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la récupération des détails de l'app marchande",
            () => api.get(`/applications/${application_id}`)
        )
    }

    static async getWorkspaceLimits(workspace_id: string): Promise<{ data: WorkspaceLimitsDTO }> {
        return request(
            "Impossible de récupérer les limites du workspace",
            () => api.get(`/applications/workspaces/${workspace_id}/limits`)
        )
    }

    static async getByCode(code: string) {
        if (!code) throw new Error("Code de l'application absent")
        return request(
            "Échec lors de la récupération de l'application marchande",
            () => api.get(`/applications/code/${code}`)
        )
    }

    static async getConfigurationStatus(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la vérification de la configuration",
            () => api.get(`/applications/${application_id}/configuration-status`)
        )
    }

    /** Journal d'audit de toutes les applications du workspace. */
    static async getWorkspaceAuditLogs(workspace_id: string, params: { from?: string; page_size?: number } = {}): Promise<{ data: { items: WorkspaceAuditLog[]; total: number } }> {
        return request(
            "Impossible de charger le journal des applications",
            () => api.get(`/applications/workspaces/${workspace_id}/audit-logs`, { params })
        )
    }

    static async getAuditLogs(application_id: string, page = 1, page_size = 20) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la récupération du journal d'activité",
            () => api.get(`/applications/${application_id}/audit-logs?page=${page}&page_size=${page_size}`)
        )
    }

    // =====================================================
    // CYCLE DE VIE
    // =====================================================

    static async create(dto: CreateMerchantAppDTO) {
        if (!dto.workspace_id) throw new Error("Id du workspace absent")
        return request(
            "Échec lors de la création de l'application marchande",
            () => api.post(`/applications/create`, dto)
        )
    }

    /** Historique des envois de webhooks du workspace, du plus récent au plus ancien. */
    static async getWebhookDeliveries(workspace_id: string, params: { application_id?: string; status?: string; from?: string; page?: number; page_size?: number } = {}) {
        const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''))
        const body = await request(
            "Impossible de charger l'historique des webhooks",
            () => api.get(`/applications/workspaces/${workspace_id}/webhook-deliveries`, { params: clean })
        )
        return body.data as WebhookDeliveriesPage
    }

    /** Secret de signature des webhooks (créé à la première lecture). */
    static async getWebhookSecret(application_id: string): Promise<string> {
        const body = await request(
            "Impossible de lire le secret de signature",
            () => api.get(`/applications/${application_id}/webhook-secret`)
        )
        return body.data.secret
    }

    /** L'ancien secret cesse immédiatement de fonctionner. */
    static async regenerateWebhookSecret(application_id: string): Promise<string> {
        const body = await request(
            "Impossible de régénérer le secret de signature",
            () => api.post(`/applications/${application_id}/webhook-secret/regenerate`)
        )
        return body.data.secret
    }

    static async update(application_id: string, dto: UpdateMerchantAppDTO) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la mise à jour de l'application marchande",
            () => api.patch(`/applications/${application_id}`, dto)
        )
    }

    /**
     * Suppression logique : passe le statut à DISABLED, la ligne reste en base.
     * Pour un retrait définitif, voir `purge`.
     */
    static async remove(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la suppression de l'application marchande",
            () => api.delete(`/applications/${application_id}`)
        )
    }

    /** Suppression definitive : l'application et ses ressources liees disparaissent. */
    static async purge(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec de la suppression de l'application marchande",
            () => api.delete(`/applications/${application_id}/purge`)
        )
    }

    // =====================================================
    // STATUT
    // =====================================================

    /** Suspension réversible : `activate` ramène l'application à VALIDE. */
    static async suspend(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la suspension de l'application",
            () => api.patch(`/applications/${application_id}/suspend`)
        )
    }

    static async activate(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la réactivation de l'application",
            () => api.patch(`/applications/${application_id}/activate`)
        )
    }

    /** Désactivation : statut terminal côté backend, une app DISABLED ne se réactive pas. */
    static async disable(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la désactivation de l'application",
            () => api.patch(`/applications/${application_id}/disable`)
        )
    }

    // =====================================================
    // SUPPRESSION (motif + nom ressaisi, puis code reçu par e-mail)
    // =====================================================

    static async requestDeletionCode(application_id: string, dto: { reason: string; confirm_name: string }) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Impossible d'envoyer le code de confirmation",
            () => api.post(`/applications/${application_id}/deletion/otp`, dto)
        )
    }

    static async confirmDeletion(application_id: string, dto: { reason: string; confirm_name: string; code: string }) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec de la suppression de l'application",
            () => api.post(`/applications/${application_id}/deletion/confirm`, dto)
        )
    }

    // =====================================================
    // ENVIRONNEMENT
    // =====================================================

    static async switchToSandbox(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors du passage en Sandbox",
            () => api.patch(`/applications/${application_id}/environment/sandbox`)
        )
    }

    /**
     * Le backend exige une application active, une configuration technique
     * complète et un workspace éligible (KYC validé côté Partner Service).
     */
    static async switchToProduction(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors du passage en Production",
            () => api.patch(`/applications/${application_id}/environment/production`)
        )
    }

    // =====================================================
    // CALLBACKS ET REDIRECTIONS
    // =====================================================

    static async updateCallback(application_id: string, callback_url: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la mise à jour du callback",
            () => api.patch(`/applications/${application_id}/callback`, { callback_url })
        )
    }

    static async updateWebhook(application_id: string, webhook_url: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la mise à jour du webhook",
            () => api.patch(`/applications/${application_id}/webhook`, { webhook_url })
        )
    }

    static async updateRedirectUrls(application_id: string, urls: CreateRedirectUrlDTO[]) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la mise à jour des URLs de redirection",
            () => api.put(`/applications/${application_id}/redirect-urls`, { urls })
        )
    }

    // =====================================================
    // WHITELIST IP
    // =====================================================

    static async listWhitelistIps(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la récupération des IPs autorisées",
            () => api.get(`/applications/${application_id}/whitelist`)
        )
    }

    static async addWhitelistIp(application_id: string, dto: AddWhitelistIpDTO) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de l'ajout de l'adresse IP",
            () => api.post(`/applications/${application_id}/whitelist`, dto)
        )
    }

    static async updateWhitelistIp(
        application_id: string,
        whitelist_id: number | string,
        dto: UpdateWhitelistIpDTO
    ) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la mise à jour de l'adresse IP",
            () => api.patch(`/applications/${application_id}/whitelist/${whitelist_id}`, dto)
        )
    }

    static async removeWhitelistIp(application_id: string, whitelist_id: number | string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors du retrait de l'adresse IP",
            () => api.delete(`/applications/${application_id}/whitelist/${whitelist_id}`)
        )
    }
}
