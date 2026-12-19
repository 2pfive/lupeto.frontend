import api from "../api";
import { request } from "../api/request";

export interface TwoFactorStatus {
    enabled: boolean;
    enabled_at: string | null;
    recovery_codes_remaining: number;
    /** Compte Google sans mot de passe : la 2FA ne protège que la connexion par mot de passe. */
    has_password: boolean;
}

export interface SessionInfo {
    id: string;
    ip_address: string | null;
    user_agent: string | null;
    last_active_at: string;
    current: boolean;
}

export interface SecurityOverview {
    two_factor: TwoFactorStatus;
    sessions: SessionInfo[];
}

export interface RolePermission {
    code: string;
    description: string | null;
}

export interface ClientRoleInfo {
    id: string;
    name: string;
    description: string | null;
    assignable: boolean;
    permissions: RolePermission[];
}

export interface ActivityAccount { id: string; email: string; firstname: string; lastname: string }

export interface ActivityLog {
    id: string;
    action: string;
    ip_address: string | null;
    user_agent: string | null;
    created_at: string;
    details: Record<string, any> | null;
    actor: ActivityAccount | null;
    target: ActivityAccount | null;
}

export interface ActivityPage { items: ActivityLog[]; total: number; page: number; page_size: number }

export class SecurityService {
    static workspaceActivity(workspaceId: string, params: { action?: string; from?: string; page_size?: number } = {}) {
        return request<ActivityPage>("Impossible de charger l'activité du workspace",
            () => api.get(`/auth/client/workspace/${workspaceId}/security-logs`, { params }))
    }

    static overview() {
        return request<SecurityOverview>("Impossible de charger la sécurité du compte", () => api.get("/auth/client/security"));
    }

    static startTwoFactorSetup() {
        return request<{ secret: string; otpauth_url: string }>("Impossible de démarrer la configuration", () => api.post("/auth/client/2fa/setup"));
    }

    static enableTwoFactor(code: string) {
        return request<{ recovery_codes: string[] }>("Activation impossible", () => api.post("/auth/client/2fa/enable", { code }));
    }

    static disableTwoFactor(password: string, code: string) {
        return request<{ enabled: false }>("Désactivation impossible", () => api.post("/auth/client/2fa/disable", { password, code }));
    }

    static regenerateRecoveryCodes(password: string, code: string) {
        return request<{ recovery_codes: string[] }>("Génération impossible", () => api.post("/auth/client/2fa/recovery-codes", { password, code }));
    }

    static revokeSession(id: string) {
        return request<{ id: string }>("Impossible de fermer la session", () => api.delete(`/auth/client/sessions/${id}`));
    }

    static revokeOtherSessions() {
        return request<{ revoked: number }>("Impossible de fermer les sessions", () => api.delete("/auth/client/sessions/others"));
    }

    static roles() {
        return request<ClientRoleInfo[]>("Impossible de charger les rôles", () => api.get("/auth/client/roles"));
    }

    static changeMemberRole(workspaceId: string, accountId: string, role: string) {
        return request<{ account_id: string; before: string | null; after: string }>(
            "Le changement de rôle a échoué",
            () => api.patch(`/auth/client/workspace/${workspaceId}/member/${accountId}/role`, { role })
        );
    }
}
