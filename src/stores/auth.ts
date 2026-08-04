import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { AuthService } from '../services/auth';

export interface AuthUser {
    id: string;
    email: string;
    firstname: string;
    lastname: string;
    account_type: string;
}

export interface AuthPermission {
    code: string;
    description?: string | null;
}

interface LoginSessionPayload {
    user: AuthUser;
    roles: string[];
    permissions: AuthPermission[];
    tokens: {
        access: string;
        refresh: string;
    };
}

interface ApiEnvelope<T> {
    success: boolean;
    data: T;
    message: string;
}

const TOKEN_KEY = 'token';
const USER_KEY = 'auth_user';

function readStoredUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw) as AuthUser;
    } catch {
        return null;
    }
}

export const useAuthStore = defineStore('auth', () => {
    const user = ref<AuthUser | null>(readStoredUser());
    const roles = ref<string[]>([]);
    const permissions = ref<AuthPermission[]>([]);
    const loading = ref(false);
    const error = ref('');

    const isAuthenticated = computed(() => !!user.value);

    function setSession(payload: LoginSessionPayload) {
        user.value = payload.user;
        roles.value = payload.roles;
        permissions.value = payload.permissions;
        localStorage.setItem(TOKEN_KEY, payload.tokens.access);
        localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
    }

    function clearSession() {
        user.value = null;
        roles.value = [];
        permissions.value = [];
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    }

    async function login(email: string, password: string) {
        loading.value = true;
        error.value = '';
        try {
            const apiResponse: ApiEnvelope<LoginSessionPayload> = await AuthService.Login(email, password);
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

    function logout() {
        clearSession();
    }

    return {
        user,
        roles,
        permissions,
        loading,
        error,
        isAuthenticated,
        login,
        loginWithGoogle,
        logout,
    };
});

export default useAuthStore;
