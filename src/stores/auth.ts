import { defineStore } from 'pinia';
import { computed, nextTick, ref } from 'vue';
import { AuthService } from '../services/auth';

export interface AuthUser {
    id: string;
    email: string;
    firstname: string;
    lastname: string;
    account_type: string;
    telephone?: string;
    /** Photo de profil (data URL). */
    avatar?: string | null;
    status?: string;
    created_at?: string;
    /** Mot de passe attribué à la création du compte : changement obligatoire. */
    is_temporary_password?: boolean;
    /** Faux pour un compte créé uniquement via Google (renvoyé par /client/me). */
    has_password?: boolean;
}

interface LoginSessionPayload {
    user: AuthUser;
    roles: string[];
    permissions?: { code: string }[];
    workspace?: Workspace | null
}

interface ApiEnvelope<T> {
    success: boolean;
    data: T;
    message: string;
}

type roles = {
    client: {
        super_admin: string,
        admin: string,
        developper: string
    }
}

export const ClientMappedRoles: Record<keyof roles["client"], string> = {
    super_admin: "Super Admin",
    admin: "Administrateur",
    developper: "Développeur"
}

/** Workspace de la liste du sélecteur. */
export interface WorkspaceSummary {
    id: string;
    name: string;
    code: string;
    status: string;
    membership: 'owner' | 'member';
    role: string | null;
    owner_name: string;
}

export interface Workspace {
    id: string;
    name: string;
    code: string;
    owner_id?: string;
    membership?: string
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<AuthUser | null>(null);
    const roles = ref<string[]>([]);
    const permissions = ref<string[]>([]);
    const workspace = ref<Workspace | null>(null)
    const workspaces = ref<WorkspaceSummary[]>([])
    const loading = ref(false);
    const error = ref('');

    function setSession(payload: LoginSessionPayload) {
        user.value = payload.user;
        roles.value = payload.roles;
        permissions.value = payload.permissions?.map((p) => p.code) ?? [];
        workspace.value = payload.workspace ?? null
    }

    function clearSession() {
        user.value = null;
        roles.value = [];
        permissions.value = [];
        workspace.value = null;
        workspaces.value = [];
    }

    /** Droits et workspace actif renvoyés après un changement de workspace ou une création. */
    function applySession(payload: { roles: string[]; permissions?: { code: string }[]; workspace?: Workspace | null }) {
        roles.value = payload.roles;
        permissions.value = payload.permissions?.map((p) => p.code) ?? [];
        workspace.value = payload.workspace ?? null;
    }

    async function loadWorkspaces() {
        const { data } = await AuthService.listWorkspaces();
        workspaces.value = data.workspaces as WorkspaceSummary[];
    }

    /**
     * Change de workspace actif puis recharge l'application : toutes les données affichées
     * (applications, paiements, notifications…) appartiennent à l'ancien workspace.
     */
    async function switchWorkspace(workspaceId: string) {
        const { data } = await AuthService.switchWorkspace(workspaceId);
        applySession(data as { roles: string[]; permissions: { code: string }[]; workspace: Workspace });
        await nextTick();
        window.location.assign('/dashboard');
    }

    /** Crée le compte puis ouvre la session. `null` si l'une des deux étapes échoue. */
    async function register(payload: {
        firstname: string;
        lastname: string;
        email: string;
        telephone: string;
        password: string;
    }): Promise<LoginSessionPayload | { two_factor_required: true } | null> {
        loading.value = true;
        error.value = '';
        try {
            await AuthService.register(payload);
        } catch (err: any) {
            error.value = err.message || "Échec de l'inscription";
            return null;
        } finally {
            loading.value = false;
        }
        return login(payload.email, payload.password);
    }

    /** `{ two_factor_required }` : mot de passe correct, mais un code de la 2FA est attendu. */
    async function login(email: string, password: string, otp?: string): Promise<LoginSessionPayload | { two_factor_required: true } | null> {
        loading.value = true;
        error.value = '';
        try {
            const apiResponse: ApiEnvelope<LoginSessionPayload | { two_factor_required: true }> = await AuthService.Login(email, password, otp);
            if ('two_factor_required' in apiResponse.data) return apiResponse.data;
            setSession(apiResponse.data);
            return apiResponse.data;
        } catch (err: any) {
            error.value = err.message || "Échec de la connexion";
            return null;
        } finally {
            loading.value = false;
        }
    }

    async function loginWithGoogle(idToken: string) {
        loading.value = true;
        error.value = '';
        try {
            const apiResponse: ApiEnvelope<LoginSessionPayload> = await AuthService.LoginWithGoogle(idToken);
            setSession(apiResponse.data);
            return apiResponse.data;
        } catch (err: any) {
            error.value = err.message || "Échec de la connexion Google";
            return null;
        } finally {
            loading.value = false;
        }
    }

    async function fetchCurrentUser() {
        error.value = '';
        loading.value = true
        try {
            const apiResponse: ApiEnvelope<LoginSessionPayload> = await AuthService.verifyMe()
            setSession(apiResponse.data)
            return apiResponse.data

        } catch (err: any) {
            error.value = err.message || "Échec lors de la tentative d'authentification";
            // Session expirée : l'utilisateur persisté n'est plus valide.
            if (err.status === 401) clearSession();
            return null;
        } finally {
            loading.value = false
        }
    }

    async function logout() {
        try {
            await AuthService.logout();
        } catch {
            // Même si le serveur est injoignable, la session locale doit disparaître.
        } finally {
            clearSession();
        }
    }

    function markPasswordChanged() {
        if (user.value) user.value = { ...user.value, is_temporary_password: false };
    }

    function updateUserInfo(info: Partial<Pick<AuthUser, 'firstname' | 'lastname' | 'telephone' | 'avatar'>>) {
        if (user.value) user.value = { ...user.value, ...info };
    }

    const can = (code: string) => permissions.value.includes(code);

    const isAuthenticated = computed(() => Boolean(user.value?.id));
    const hasWorkspace = computed(() => Boolean(workspace.value?.id));
    const isWorkspaceOwner = computed(() => workspace.value?.membership === 'owner');

    return {
        user,
        roles,
        permissions,
        can,
        workspace,
        workspaces,
        applySession,
        loadWorkspaces,
        switchWorkspace,
        isAuthenticated,
        hasWorkspace,
        isWorkspaceOwner,
        loading,
        error,
        fetchCurrentUser,
        login,
        register,
        loginWithGoogle,
        logout,
        clearSession,
        markPasswordChanged,
        updateUserInfo,
    };
}, {
    persist: {
        pick: ['user', 'roles', 'permissions']
    }
});

export default useAuthStore;
