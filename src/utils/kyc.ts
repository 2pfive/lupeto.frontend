import type { DemandeStatut, KycStatus, KycStep, SubmissionStatus } from '../services/partner'

export type StatusColor = 'success' | 'error' | 'warning' | 'primary' | 'blue' | 'neutral'

interface StatusDisplay {
    label: string
    color: StatusColor
}

export const KYC_STATUS: Record<KycStatus, StatusDisplay> = {
    PENDING: { label: 'Documents attendus', color: 'neutral' },
    IN_REVIEW: { label: 'En cours de vérification', color: 'blue' },
    ACTION_REQUIRED: { label: 'Action requise', color: 'warning' },
    VALIDATED: { label: 'Validé', color: 'success' },
    REJECTED: { label: 'Rejeté', color: 'error' },
}

export const KYC_STEPS: { value: KycStep; label: string; description: string }[] = [
    { value: 'DOCUMENT_COLLECTION', label: 'Collecte des pièces', description: 'Dépôt des pièces justificatives demandées.' },
    { value: 'DOCUMENT_VERIFICATION', label: 'Vérification', description: 'Contrôle des documents par LupétoPay.' },
    { value: 'COMPLIANCE_REVIEW', label: 'Conformité', description: 'Analyse de conformité du dossier.' },
    { value: 'FINAL_DECISION', label: 'Décision finale', description: 'Validation ou refus du dossier marchand.' },
]

export const DEMANDE_STATUS: Record<DemandeStatut, StatusDisplay> = {
    INITIEE: { label: 'Initiée', color: 'neutral' },
    EN_ATTENTE: { label: 'En attente du KYC', color: 'blue' },
    VALIDEE: { label: 'Validée', color: 'success' },
    REJETEE: { label: 'Rejetée', color: 'error' },
}

export const SUBMISSION_STATUS: Record<SubmissionStatus | 'MISSING', StatusDisplay> = {
    MISSING: { label: 'À fournir', color: 'neutral' },
    PENDING: { label: 'À fournir', color: 'neutral' },
    SUBMITTED: { label: 'Soumis', color: 'blue' },
    APPROVED: { label: 'Approuvé', color: 'success' },
    REJECTED: { label: 'À corriger', color: 'error' },
}

export const DEMANDE_ACTIONS: Record<string, string> = {
    CREATED: 'Demande créée',
    REVIEW_STARTED: 'Revue démarrée',
    REQUEST_APPROVED: 'Demande approuvée',
    REQUEST_REJECTED: 'Demande rejetée',
    COMMENT_ADDED: 'Commentaire ajouté',
    KYC_REQUESTED: 'KYC demandé',
    KYC_COMPLETED: 'KYC complété',
    LIMITS_UPDATED: 'Limites de production modifiées',
}

/** Libellés lisibles des champs structurés attendus par certains requirements. */
export const JSON_FIELD_LABELS: Record<string, string> = {
    number: 'Numéro',
    name: 'Nom complet',
    dob: 'Date de naissance',
    percentage: 'Pourcentage de détention',
    nationality: 'Nationalité',
}

export const KYC_MAX_FILE_SIZE = 10 * 1024 * 1024

export function formatDate(value: string | null | undefined, withTime = false): string {
    if (!value) return '—'
    return new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    })
}
