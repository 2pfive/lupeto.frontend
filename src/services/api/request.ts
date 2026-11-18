/** Enveloppe standard des réponses du backend (createApiResponse). */
export interface ApiEnvelope<T> {
    success: boolean;
    data: T;
    message: string;
}

/** Erreur normalisée renvoyée par les services aux vues et aux stores. */
export interface ServiceError {
    message: string;
    status: number;
}

/**
 * Exécute un appel API et normalise les erreurs en `{ message, status }`,
 * la forme attendue par les vues et les stores.
 */
export async function request<T>(
    fallbackMessage: string,
    call: () => Promise<{ data: ApiEnvelope<T> }>
): Promise<ApiEnvelope<T>> {
    try {
        const response = await call()
        return response.data
    } catch (error: any) {
        if (error.response) {
            throw {
                message: error.response.data?.message || fallbackMessage,
                status: error.response.status
            } satisfies ServiceError;
        }

        if (error.request) {
            throw { message: "Serveur inaccessible", status: 0 } satisfies ServiceError;
        }

        throw { message: fallbackMessage, status: 500 } satisfies ServiceError;
    }
}

/** Message lisible d'une erreur quelconque levée par un service. */
export function errorMessage(error: unknown, fallback: string): string {
    if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' && error.message) {
        return error.message
    }
    return fallback
}
