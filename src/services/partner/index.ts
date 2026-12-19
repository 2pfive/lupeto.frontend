import api from "../api";
import { request } from "../api/request";
import { WorkspaceService } from "../workspace";

export type ProfileType = 'INDIVIDUAL' | 'COMPANY'
export type KycStatus = 'PENDING' | 'IN_REVIEW' | 'ACTION_REQUIRED' | 'VALIDATED' | 'REJECTED'
export type KycStep = 'DOCUMENT_COLLECTION' | 'DOCUMENT_VERIFICATION' | 'COMPLIANCE_REVIEW' | 'FINAL_DECISION'
export type DemandeStatut = 'INITIEE' | 'EN_ATTENTE' | 'VALIDEE' | 'REJETEE'
export type SubmissionStatus = 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'REJECTED'
export type RequirementType = 'DOCUMENT_ONLY' | 'TEXT_ONLY' | 'HYBRID'

/** Secteurs d'activité proposés au marchand (la valeur enregistrée est le libellé). */
export const BUSINESS_SECTORS: { label: string; value: string }[] = [
    'E-commerce et marketplace',
    'Commerce de détail',
    'Services financiers et assurance',
    'Télécommunications et mobile',
    'Transport et logistique',
    'Éducation et formation',
    'Santé et pharmacie',
    'Restauration et hôtellerie',
    'Tourisme et loisirs',
    'Immobilier et construction',
    'Énergie et eau',
    'Agriculture et agroalimentaire',
    'Médias et divertissement',
    'Technologie et logiciels',
    'Associations et ONG',
    'Administration publique',
    'Autre',
].map((label) => ({ label, value: label }))

/** Nom de la région à partir de son code. */
export const partnerCountryName = (code?: string) => PARTNER_COUNTRIES.find((c) => c.value === code)?.label ?? code ?? ''

/** Codes pays acceptés par le partner-service (CreateProfilMerchantValidator). */
export const PARTNER_COUNTRIES: { label: string; value: string }[] = [
    { label: 'Congo', value: 'CG' },
    { label: 'Cameroun', value: 'CM' },
    { label: "Côte d'Ivoire", value: 'CI' },
    { label: 'Sénégal', value: 'SN' },
    { label: 'Maroc', value: 'MA' },
    { label: 'Tunisie', value: 'TN' },
    { label: 'Algérie', value: 'DZ' },
    { label: 'Belgique', value: 'BE' },
    { label: 'Suisse', value: 'CH' },
    { label: 'Canada', value: 'CA' },
]

export interface KycRequirement {
    id: string;
    label: string;
    code: string | null;
    type: RequirementType;
    is_required: boolean;
    allow_documents: boolean;
    allow_text: boolean;
    allow_json: boolean;
    document_types: string[];
    validation_config: {
        requiredFields?: string[];
        requiredJsonSchema?: { fields?: string[] };
        acceptedFormats?: string[];
        [key: string]: unknown;
    } | null;
}

export interface KycDocument {
    id: string;
    created_at: string;
    data: {
        originalname: string;
        filename: string;
        mimetype: string;
        size: number;
    };
}

export interface KycSubmission {
    id: string;
    requirement_id: string;
    label: string;
    status: SubmissionStatus;
    reviewer_comment: string | null;
    reviewed_at: string | null;
    text_value: string | null;
    json_value: Record<string, unknown> | null;
    documents: KycDocument[];
}

export interface DemandeHistory {
    id: string;
    action: string;
    previous_status: DemandeStatut | null;
    new_status: DemandeStatut;
    comment: string | null;
    created_at: string;
}

export interface MerchantOnboarding {
    account_id: string;
    merchant_id: string;
    workspace_id: string | null;
    raison_sociale: string;
    secteur_activite: string;
    adresse: string;
    pays: string;
    created_at: string;
    kyc_profile: {
        id: string;
        type: ProfileType;
        status: KycStatus;
        step: KycStep;
        policy: { id: string; name: string; description: string | null; requirements: KycRequirement[] } | null;
        requirement_submissions: KycSubmission[];
        demandeMarchandes: { id: string; status: DemandeStatut; created_at: string; histories: DemandeHistory[] }[];
    };
}

/** Saisie en cours pour un requirement, avant soumission. */
export interface RequirementDraft {
    text: string;
    json: Record<string, string>;
    files: File[];
}

export interface CreateMerchantProfileDTO {
    raisonSociale: string;
    secteurActivite: string;
    adresseLegale: string;
    pays: string;
    profileType: ProfileType;
    workspace_id: string;
}

/**
 * Codes de requirement sans DocumentType acceptés par la route de soumission
 * (CUSTOM_REQUIREMENT_CODES dans PartnerController.submitKYC) : toute autre
 * clé est ignorée silencieusement par le backend.
 */
const SUBMITTABLE_CUSTOM_CODES = ['PHONE_NUMBER', 'TAX_NUMBER', 'UBO']

/**
 * Clé attendue par le partner-service pour soumettre un requirement :
 * son premier DocumentType, ou à défaut son `code` (ex: PHONE_NUMBER).
 * `null` = requirement non soumissible en l'état de la configuration backend.
 */
export function requirementKey(requirement: KycRequirement): string | null {
    if (requirement.document_types[0]) return requirement.document_types[0]
    if (requirement.code && SUBMITTABLE_CUSTOM_CODES.includes(requirement.code)) return requirement.code
    return null
}

/** Champs structurés (JSON) attendus par un requirement, d'après sa validation_config. */
export function requirementJsonFields(requirement: KycRequirement): string[] {
    if (!requirement.allow_json) return []
    const config = requirement.validation_config
    return config?.requiredFields ?? config?.requiredJsonSchema?.fields ?? []
}

/**
 * Le dossier marchand est porté par le compte propriétaire du workspace
 * (client_api_id côté partner-service).
 */
export class PartnerService {

    /** Compte propriétaire du workspace, qui porte le dossier marchand. */
    static async resolveOwnerId(workspaceId: string, currentUserId: string, isOwner: boolean) {
        if (isOwner) return currentUserId
        const response = await WorkspaceService.getWorkspaceById(workspaceId)
        return response.data.owner.id
    }

    static async getOnboarding(ownerAccountId: string) {
        return request<MerchantOnboarding>(
            "Impossible de récupérer le dossier marchand",
            () => api.get(`/partners/${ownerAccountId}/onboarding`)
        )
    }

    static async createProfile(dto: CreateMerchantProfileDTO) {
        return request<unknown>(
            "Impossible de créer le profil marchand",
            () => api.post(`/partners`, dto)
        )
    }

    /**
     * `files` : un fichier par clé de requirement (nom du champ multipart).
     * `values` : texte / JSON par clé de requirement.
     */
    static async submitKyc(
        ownerAccountId: string,
        values: Record<string, { text?: string; json?: Record<string, string> }>,
        files: Record<string, File[]>
    ) {
        const form = new FormData()
        form.append('values', JSON.stringify(values))
        for (const [key, list] of Object.entries(files)) {
            for (const file of list) form.append(key, file)
        }

        return request<unknown>(
            "Impossible de soumettre le dossier KYC",
            () => api.post(`/partners/${ownerAccountId}/kyc`, form, {
                // laisse le navigateur poser le boundary multipart
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 60000,
            })
        )
    }

    /** URL de consultation d'une pièce déposée (servie par le partner-service). */
    static documentUrl(filename: string) {
        return `${import.meta.env.VITE_BASE_URL}/partners/uploads/${encodeURIComponent(filename)}`
    }
}
