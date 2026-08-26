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

export class ApiKeyService {

    static async create(dto: CreateApiKeyDTO) {
        try {
            if (!dto.application_id) throw new Error("Id de l'application absent")
            const response = await api.post(`/auth/api-keys`, dto)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la génération de la clé API",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async revoke(id: string) {
        try {
            if (!id) throw new Error("Id de la clé API absent")
            const response = await api.patch(`/auth/api-keys/${id}/revoke`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la révocation de la clé API",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async listByApplication(application_id: string) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.get(`/auth/api-keys/app/${application_id}`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la récupération des clés API",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }
}
