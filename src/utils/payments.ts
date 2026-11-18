import type { PaymentStatus } from '../services/payment'
import type { StatusColor } from './kyc'

export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; color: StatusColor }> = {
    PENDING: { label: 'En attente', color: 'neutral' },
    PROCESSING: { label: 'En cours', color: 'blue' },
    SUCCESSFUL: { label: 'Réussie', color: 'success' },
    FAILED: { label: 'Échouée', color: 'error' },
    EXPIRED: { label: 'Expirée', color: 'warning' },
}

export const PAYMENT_SOURCES: Record<string, string> = {
    API: 'Requête marchand',
    OPERATOR_EVENT: 'Notification opérateur',
    RECONCILIATION: 'Réconciliation automatique',
}

export const OPERATOR_LABELS: Record<string, string> = {
    MTN_CG: 'MTN MoMo',
    AIRTEL_CG: 'Airtel Money',
}

/** Montant entier formaté à la française : 15000 XAF -> "15 000 XAF". */
export function formatAmount(amount: string | number, currency: string): string {
    const value = Number(amount)
    if (Number.isNaN(value)) return `${amount} ${currency}`
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value)} ${currency}`
}

/** Affiche un MSISDN international lisible : 242069371929 -> +242 06 937 19 29. */
export function formatMsisdn(msisdn: string): string {
    const digits = msisdn.replace(/^\+/, '')
    if (/^242\d{9}$/.test(digits)) {
        const national = digits.slice(3)
        return `+242 ${national.slice(0, 2)} ${national.slice(2, 5)} ${national.slice(5, 7)} ${national.slice(7)}`
    }
    return `+${digits}`
}

export function formatDateTime(value: string | null | undefined): string {
    if (!value) return '—'
    return new Date(value).toLocaleString('fr-FR', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
}

/** Période de filtrage -> date de début (ISO), ou undefined pour « tout ». */
export function periodStart(period: string): string | undefined {
    const days = Number(period)
    if (!days) return undefined
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}
