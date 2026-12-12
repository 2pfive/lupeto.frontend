import api from "../api";
import { request } from "../api/request";

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'SUCCESSFUL' | 'FAILED' | 'EXPIRED'
export type PaymentEnvironment = 'SANDBOX' | 'PRODUCTION'

export interface Payment {
    id: string;
    merchant_reference: string;
    status: PaymentStatus;
    amount: string;
    currency: string;
    payer: { msisdn: string };
    operator: string | null;
    description: string | null;
    metadata: Record<string, unknown> | null;
    environment: PaymentEnvironment;
    /** `reason` : motif lisible ; `operator_reason` : texte brut de l'opérateur. */
    failure: { code: string; reason: string | null; operator_reason?: string | null } | null;
    operator_transaction_id: string | null;
    application_id: string;
    created_at: string;
    completed_at: string | null;
}

export interface PaymentEvent {
    id: string;
    created_at: string;
    from_status: PaymentStatus | null;
    to_status: PaymentStatus;
    source: string;
    reason: string | null;
    payment: { id: string; application_id: string; environment: PaymentEnvironment; merchant_reference: string; amount: string; currency: string; failure_code: string | null };
}

export interface PaymentHistoryEntry {
    from_status: PaymentStatus | null;
    to_status: PaymentStatus;
    /** API | OPERATOR_EVENT | RECONCILIATION */
    source: string;
    reason: string | null;
    created_at: string;
}

export interface PaymentDetail extends Payment {
    dispatch_attempts: number;
    history: PaymentHistoryEntry[];
}

export interface PaymentSummary {
    total: number;
    counts: Record<PaymentStatus, number>;
    in_progress: number;
    /** Montant encaissé (paiements réussis) par devise */
    successful_amount: Record<string, string>;
    /** En %, calculé sur les paiements terminés ; null si aucun */
    success_rate: number | null;
}

export interface WorkspacePaymentsResponse {
    items: Payment[];
    total: number;
    /** Vrai si plus de lignes correspondent que celles renvoyées (500 max). */
    truncated: boolean;
    summary: PaymentSummary;
}

export interface PaymentFilters {
    status?: string;
    environment?: string;
    application_id?: string;
    from?: string;
}

export interface ApplicationStatsPeriod {
    total: number;
    /** % de paiements réussis parmi les paiements terminés ; null s'il n'y en a aucun. */
    success_rate: number | null;
    /** Montant encaissé (paiements réussis), dans la devise de l'application. */
    amount: number;
    /** Délai moyen entre la création et la confirmation, en secondes ; null s'il n'y a aucun paiement réussi. */
    avg_seconds: number | null;
}

export interface ApplicationStats {
    days: number;
    current: ApplicationStatsPeriod;
    previous: ApplicationStatsPeriod;
    series: { day: string; total: number }[];
}

/** Lecture des paiements pour le dashboard (session utilisateur). */
export class PaymentDashboardService {

    /** Indicateurs d'une application sur `days` jours, comparés à la période précédente. */
    static async applicationStats(workspaceId: string, applicationId: string, days = 30) {
        const body = await request<ApplicationStats>(
            "Impossible de charger les indicateurs de l'application",
            () => api.get(`/payment/dashboard/workspaces/${workspaceId}/applications/${applicationId}/stats`, { params: { days } })
        )
        return body.data
    }

    static async listForWorkspace(workspaceId: string, filters: PaymentFilters = {}) {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value))
        return request<WorkspacePaymentsResponse>(
            "Impossible de récupérer les transactions",
            () => api.get(`/payment/dashboard/workspaces/${workspaceId}/payments`, { params })
        )
    }

    static async get(workspaceId: string, paymentId: string) {
        return request<PaymentDetail>(
            "Impossible de récupérer la transaction",
            () => api.get(`/payment/dashboard/workspaces/${workspaceId}/payments/${paymentId}`)
        )
    }

    /** Historique des changements de statut de tous les paiements du workspace. */
    static async workspaceEvents(workspaceId: string, params: { from?: string; limit?: number } = {}) {
        return request<{ items: PaymentEvent[]; total: number; truncated: boolean }>(
            "Impossible de charger les événements de paiement",
            () => api.get(`/payment/dashboard/workspaces/${workspaceId}/events`, { params })
        )
    }
}
