import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
    WorkspaceService,
    type CreateWorkspaceDTO,
    type Workspace,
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
            currentWorkspace.value = response.data ?? response;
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

    function clearWorkspace() {
        currentWorkspace.value = null;
        invitations.value = [];
        error.value = '';
    }

    return {
        currentWorkspace,
        invitations,
        loading,
        error,
        createWorkspace,
        getWorkspaceForOwner,
        getWorkspaceInvitations,
        clearWorkspace,
    };
});

export default useWorkspaceStore;
