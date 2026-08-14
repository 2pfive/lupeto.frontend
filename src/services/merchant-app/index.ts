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
    apiKey?: ApiKeysDTO[];
    whitelist?: unknown[];
    redirectUrls?: unknown[];
    audit_logs?:unknown[]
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

export class MerchantAppService {

    static async getAll(workspace_id: string) {
        try {
            if (!workspace_id) throw new Error("Id du workspace absent")
            const response = await api.get(`/applications/all?workspace_id=${workspace_id}`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la récupération de la liste des applications",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async getById(application_id: string) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.get(`/applications/${application_id}`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la récupération des détails de l'app marchande",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }
    static async create() {

    }
}

