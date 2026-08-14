import api from "../api";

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

export interface InvitationPaylaod {
    email: string;
    inviter_id: string;
    workspace_id: string;
    role: string
}

export class WorkspaceService {

    static async CreateWorkspaceWithMember(payload: CreateWorkspaceDTO) {
        try {
            const response = await api.post<{ success: boolean; data: CreateWorkspaceResponse ;message:string}>(
                '/auth/client/workspace/with-members',
                payload,
            )
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la création du worskpace",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async getWorkspaceForOwner(owner_id: string) {
        try {
            const response = await api.get(`/auth/client/workspace/owner/${owner_id}`)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la récupération du workspace",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async getWorkspaceInvitations(workspace_id: string) {
        try {
            const response = await api.get<{ success: boolean; data: WorkspaceInvitationsResponse }>(
                `/auth/client/workspace/${workspace_id}/invitations`,
            )
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la récupération des invitations",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async inviteMembers(invitation: InvitationPaylaod) {
        try {
            const response = await api.post(`/auth/client/workspace/invitation`, invitation)
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors de la création de l'invitation",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }
}
