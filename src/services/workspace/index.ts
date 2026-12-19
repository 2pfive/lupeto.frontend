import api from "../api";
import { request } from "../api/request";

export interface CreateWorkspaceDTO {
    name: string,
    members: {
        email: string;
        role: string;
    }[]
}

export interface Workspace {
    id: string;
    name: string;
    code: string;
    owner_id: string;
    membership?: string;
}

export interface CreateWorkspaceResponse {
    workspace: Workspace;
    invitations: unknown[];
    notifications: {
        published: number;
        failed: number;
    };
}

export interface WorkspaceInvitation {
    id: string;
    email: string;
    status: string;
    expires_at: string;
    accepted_at: string | null;
    declined_at: string | null;
    cancelled_at: string | null;
    created_at: string;
    updated_at: string;
    role: {
        id: string;
        name: string;
    };
    inviter: {
        firstname: string;
        lastname: string;
    };
}

export interface WorkspaceInvitationsResponse {
    workspace: Workspace;
    invitations: WorkspaceInvitation[];
}

export interface WorkspaceAccount {
    id: string;
    email: string;
    firstname: string;
    lastname: string;
    role?: string;
}

/** Réponse de GET /client/workspace/:id (propriétaire + membres). */
export interface WorkspaceDetails {
    id: string;
    name: string;
    code: string;
    owner: WorkspaceAccount;
    members: { account: WorkspaceAccount }[];
}

/** L'inviteur est déduit de la session côté backend. */
export interface InvitationPayload {
    email: string;
    workspace_id: string;
    role: string
}

export class WorkspaceService {

    static async CreateWorkspaceWithMember(payload: CreateWorkspaceDTO) {
        return request<CreateWorkspaceResponse>(
            "Échec lors de la création du worskpace",
            () => api.post('/auth/client/workspace/with-members', payload)
        )
    }

    static async getWorkspaceForOwner(owner_id: string) {
        return request<Workspace>(
            "Échec lors de la récupération du workspace",
            () => api.get(`/auth/client/workspace/owner/${owner_id}`)
        )
    }

    static async getWorkspaceById(workspace_id: string) {
        return request<WorkspaceDetails>(
            "Échec lors de la récupération du workspace",
            () => api.get(`/auth/client/workspace/${workspace_id}`)
        )
    }

    static async getWorkspaceInvitations(workspace_id: string) {
        return request<WorkspaceInvitationsResponse>(
            "Échec lors de la récupération des invitations",
            () => api.get(`/auth/client/workspace/${workspace_id}/invitations`)
        )
    }

    static async inviteMembers(invitation: InvitationPayload) {
        return request<{ invitation: WorkspaceInvitation }>(
            "Échec lors de la création de l'invitation",
            () => api.post(`/auth/client/workspace/invitation`, invitation)
        )
    }

    static async cancelInvitation(workspace_id: string, invitation_id: string) {
        return request<{ id: string; status: string }>(
            "Échec lors de l'annulation de l'invitation",
            () => api.delete(`/auth/client/workspace/${workspace_id}/invitations/${invitation_id}`)
        )
    }

    static async removeMember(workspace_id: string, account_id: string) {
        return request<unknown>(
            "Échec lors du retrait du membre",
            () => api.delete(`/auth/client/workspace/${workspace_id}/member/${account_id}`)
        )
    }
}
