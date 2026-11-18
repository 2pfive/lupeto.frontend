import api from "../api";
import { request } from "../api/request";

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED' | 'CANCELLED'

export interface InvitationPreview {
    email: string;
    status: InvitationStatus;
    expires_at: string;
    workspace: { name: string };
    role: { name: string };
    inviter: { firstname: string; lastname: string };
    /** Un compte existe déjà pour cet email : pas de formulaire d'inscription. */
    account_exists: boolean;
}

/** Champs requis uniquement si aucun compte n'existe pour l'email invité. */
export interface AcceptInvitationDTO {
    firstname?: string;
    lastname?: string;
    telephone?: string;
    password?: string;
}

export interface AcceptInvitationResult {
    email: string;
    account_created: boolean;
    workspace: { id: string; name: string };
}

/**
 * Routes publiques : le token reçu par email fait office d'authentification.
 */
export class InvitationService {

    static async preview(token: string) {
        return request<InvitationPreview>(
            "Impossible de récupérer l'invitation",
            () => api.get(`/auth/client/invitations/${encodeURIComponent(token)}`)
        )
    }

    static async accept(token: string, dto: AcceptInvitationDTO = {}) {
        return request<AcceptInvitationResult>(
            "Impossible d'accepter l'invitation",
            () => api.post(`/auth/client/invitations/${encodeURIComponent(token)}/accept`, dto)
        )
    }

    static async decline(token: string) {
        return request<{ email: string; status: InvitationStatus }>(
            "Impossible de refuser l'invitation",
            () => api.post(`/auth/client/invitations/${encodeURIComponent(token)}/decline`)
        )
    }
}
