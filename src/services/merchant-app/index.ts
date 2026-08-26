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

export interface CreateRedirectUrlDTO {
    url: string;
    type?: string;
}

export interface AddWhitelistIpDTO {
    ip_address: string;
    label?: string;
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
    static async create(dto: CreateMerchantAppDTO) {
        try {
            if (!dto.workspace_id) throw new Error("Id du workspace absent")
            const response = await api.post(`/applications/create`, dto)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la création de l'application marchande",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async updateRedirectUrls(application_id: string, urls: CreateRedirectUrlDTO[]) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.put(`/applications/${application_id}/redirect-urls`, { urls })
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la mise à jour des URLs de redirection",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async addWhitelistIp(application_id: string, dto: AddWhitelistIpDTO) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.post(`/applications/${application_id}/whitelist`, dto)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de l'ajout de l'adresse IP",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async removeWhitelistIp(application_id: string, whitelist_id: number | string) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.delete(`/applications/${application_id}/whitelist/${whitelist_id}`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors du retrait de l'adresse IP",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async updateCallback(application_id: string, callback_url: string) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.patch(`/applications/${application_id}/callback`, { callback_url })
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la mise à jour du callback",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw error;
        }
    }

    static async updateWebhook(application_id: string, webhook_url: string) {
        try {
            if (!application_id) throw new Error("Id de l'application absent")
            const response = await api.patch(`/applications/${application_id}/webhook`, { webhook_url })
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la mise à jour du webhook",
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

