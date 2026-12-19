import api from "../api";

export type ApiKeyEnvironment = 'SANDBOX' | 'PRODUCTION'

export interface CreateApiKeyDTO {
    application_id: string;
    environnement?: ApiKeyEnvironment;
    credentials_name?: string;
    /** Durée de validité en jours. 0 ou absent = n'expire jamais. */
    expires_in_days?: number;
}

export interface CreatedApiKey {
    id: string;
    public_key: string;
    secret: string;
    prefix: string;
    environment: ApiKeyEnvironment;
    credential_name?: string | null;
    expires_at?: string | null;
    token: string;
}

export interface ApiKeyRecord {
    id: string;
    key: string;
    status: string;
    environment: ApiKeyEnvironment;
    created_at?: string;
    revoked_at?: string | null;
    expires_at?: string | null;
    credential_name?: string | null;
    last_usage?: string | null;
}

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

export class ApiKeyService {

    static async create(dto: CreateApiKeyDTO) {
        if (!dto.application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la génération de la clé API",
            () => api.post(`/auth/api-keys`, dto)
        )
    }

    static async revoke(id: string) {
        if (!id) throw new Error("Id de la clé API absent")
        return request(
            "Échec lors de la révocation de la clé API",
            () => api.patch(`/auth/api-keys/${id}/revoke`)
        )
    }

    /**
     * Suppression définitive d'une clé. Le backend la refuse (400) tant que la
     * clé est active : il faut la révoquer, ou attendre son expiration.
     */
    static async remove(id: string) {
        if (!id) throw new Error("Id de la clé API absent")
        return request(
            "Échec lors de la suppression de la clé API",
            () => api.delete(`/auth/api-keys/${id}`)
        )
    }

    static async listByApplication(application_id: string) {
        if (!application_id) throw new Error("Id de l'application absent")
        return request(
            "Échec lors de la récupération des clés API",
            () => api.get(`/auth/api-keys/app/${application_id}`)
        )
    }
}
