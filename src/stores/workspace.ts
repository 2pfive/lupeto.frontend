import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
    WorkspaceService,
    type CreateWorkspaceDTO,
    type InvitationPayload,
    type Workspace,
    type WorkspaceDetails,
} from '../services/workspace';

export interface WorkspaceInvitation {
    id: string;
    email: string;
    status: string;
    expires_at: string;
    accepted_at?: string | null;
    declined_at?: string | null;
    cancelled_at?: string | null;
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

export const useWorkspaceStore = defineStore('workspace', () => {
    const currentWorkspace = ref<Workspace | null>(null);
    const details = ref<WorkspaceDetails | null>(null);
    const invitations = ref<WorkspaceInvitation[]>([]);
    const loading = ref(false);
    const error = ref('');

    async function createWorkspace(payload: CreateWorkspaceDTO) {
        loading.value = true;
        error.value = '';

        try {
            const response = await WorkspaceService.CreateWorkspaceWithMember(payload);

            if (!response.success || !response.data?.workspace) {
                throw new Error(response.message || 'Impossible de créer le workspace');
            }

            currentWorkspace.value = response.data.workspace;
            return response.data;
        } catch (err: any) {
            error.value = err?.message || 'Impossible de créer le workspace';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function getWorkspaceForOwner(ownerId: string) {
        loading.value = true;
        error.value = '';

        try {
            const response = await WorkspaceService.getWorkspaceForOwner(ownerId);
            currentWorkspace.value = response.data;
            return currentWorkspace.value;
        } catch (err: any) {
            error.value = err?.message || 'Impossible de récupérer le workspace';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function getWorkspaceInvitations(workspaceId: string) {
        loading.value = true;
        error.value = '';

        try {
            const response = await WorkspaceService.getWorkspaceInvitations(workspaceId);
            currentWorkspace.value = response.data.workspace;
            invitations.value = response.data.invitations;
            return response.data;
        } catch (err: any) {
            error.value = err?.message || 'Impossible de récupérer les invitations';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    /** Propriétaire, membres et invitations du workspace (page Paramètres). */
    async function loadWorkspaceDetails(workspaceId: string) {
        loading.value = true;
        error.value = '';

        try {
            const [detailsResponse, invitationsResponse] = await Promise.all([
                WorkspaceService.getWorkspaceById(workspaceId),
                WorkspaceService.getWorkspaceInvitations(workspaceId),
            ]);
            details.value = detailsResponse.data;
            invitations.value = invitationsResponse.data.invitations;
            return details.value;
        } catch (err: any) {
            error.value = err?.message || 'Impossible de récupérer le workspace';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function inviteMember(payload: InvitationPayload) {
        const response = await WorkspaceService.inviteMembers(payload);
        const invitation = response.data.invitation;
        // un renvoi met à jour l'invitation existante au lieu d'en ajouter une deuxième
        invitations.value = [invitation, ...invitations.value.filter((item) => item.id !== invitation.id)];
        return invitation;
    }

    async function cancelInvitation(workspaceId: string, invitationId: string) {
        const response = await WorkspaceService.cancelInvitation(workspaceId, invitationId);
        invitations.value = invitations.value.map((invitation) =>
            invitation.id === invitationId ? { ...invitation, status: response.data.status } : invitation
        );
    }

    async function removeMember(workspaceId: string, accountId: string) {
        await WorkspaceService.removeMember(workspaceId, accountId);
        if (details.value) {
            details.value = {
                ...details.value,
                members: details.value.members.filter((member) => member.account.id !== accountId),
            };
        }
    }

    function clearWorkspace() {
        currentWorkspace.value = null;
        details.value = null;
        invitations.value = [];
        error.value = '';
    }

    return {
        currentWorkspace,
        details,
        invitations,
        loading,
        error,
        createWorkspace,
        getWorkspaceForOwner,
        getWorkspaceInvitations,
        loadWorkspaceDetails,
        inviteMember,
        cancelInvitation,
        removeMember,
        clearWorkspace,
    };
});

export default useWorkspaceStore;
