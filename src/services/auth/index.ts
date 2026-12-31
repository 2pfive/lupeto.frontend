import api from "../api";
import { request } from "../api/request";

export class AuthService {

    /** Workspaces du compte (propriétaire ou membre) et workspace actif. */
    static async listWorkspaces() {
        return request<{ current_id: string | null; workspaces: unknown[] }>(
            "Impossible de charger vos workspaces",
            () => api.get("/auth/client/workspaces")
        )
    }

    /** Change de workspace actif : les droits et le jeton d'accès sont renouvelés. */
    static async switchWorkspace(workspaceId: string) {
        return request<{ roles: string[]; permissions: { code: string }[]; workspace: unknown }>(
            "Impossible de changer de workspace",
            () => api.post("/auth/client/workspace/switch", { workspace_id: workspaceId })
        )
    }

    /** Révoque le refresh token et efface les cookies httpOnly côté serveur. */
    static async logout() {
        return request<null>(
            "Échec de la déconnexion",
            () => api.post("/auth/client/logout")
        )
    }

    /** Étape 1 : vérifie l'ancien mot de passe et envoie un code par e-mail. */
    static async requestPasswordChangeCode(oldPassword: string, newPassword: string) {
        return request<{ sent_to: string; expires_in_seconds: number }>(
            "Impossible d'envoyer le code de vérification",
            () => api.post("/auth/change-password/request-code", { oldPassword, newPassword })
        )
    }

    /** Étape 2 : applique le changement avec le code reçu par e-mail. */
    static async changePassword(oldPassword: string, newPassword: string, code: string) {
        return request<unknown>(
            "Échec du changement de mot de passe",
            () => api.patch("/auth/change-password", { oldPassword, newPassword, code })
        )
    }

    /** Verrouillé quand le propriétaire du workspace a un dossier KYC en cours d'examen ou validé. */
    static async getProfileLock() {
        return request<{ locked: boolean; reason?: string }>(
            "Échec de la vérification du verrouillage du profil",
            () => api.get("/auth/client/me/profile-lock")
        )
    }

    static async updateProfile(payload: { firstname: string; lastname: string; telephone: string }) {
        return request<{ firstname: string; lastname: string; telephone: string }>(
            "Échec de la mise à jour du profil",
            () => api.patch("/auth/client/me/profile", payload)
        )
    }

    /** Photo de profil : data URL JPEG/PNG/WebP déjà réduite, ou null pour la retirer. */
    static async updateAvatar(avatar: string | null) {
        return request<{ avatar: string | null }>(
            "Échec de la mise à jour de la photo",
            () => avatar === null ? api.delete("/auth/client/me/avatar") : api.put("/auth/client/me/avatar", { avatar })
        )
    }

    /** Mot de passe oublié : envoie un lien par e-mail (réponse identique si le compte n'existe pas). */
    static async forgotPassword(email: string) {
        return request<null>(
            "Impossible d'envoyer le lien de réinitialisation",
            () => api.post("/auth/forgot-password", { email, account_type: "client" })
        )
    }

    static async resetPassword(accountId: string, token: string, newPassword: string) {
        return request<null>(
            "Échec de la réinitialisation du mot de passe",
            () => api.post("/auth/reset-password", { account_id: accountId, token, newPassword, account_type: "client" })
        )
    }

    /** Remplacement du mot de passe temporaire attribué à la création du compte. */
    static async forceChangePassword(newPassword: string) {
        return request<unknown>(
            "Échec du changement de mot de passe",
            () => api.patch("/auth/force-change-password", { newPassword })
        )
    }

    /** Crée un compte client. La session est ouverte ensuite par login. */
    static async register(payload: {
        firstname: string;
        lastname: string;
        email: string;
        telephone: string;
        password: string;
    }) {
        return request<unknown>(
            "Impossible de créer le compte",
            () => api.post("/auth/client/register", payload)
        )
    }

    static async Login(email: string, password: string, otp?: string) {
        if (!email || !password) {
            throw { message: "Email et mot de passe requis", status: 400 };
        }

        try {
            const response = await api.post("/auth/client/login", { email, password, ...(otp ? { otp } : {}) });
            return response.data;

        } catch (error: any) {

            if (error.response) {
                throw {
                    message: error.response.data?.message || "Erreur lors de la connexion",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async LoginWithGoogle(idToken: string) {
        if (!idToken) {
            throw { message: "Jeton Google requis", status: 400 };
        }

        try {
            const response = await api.post("/auth/client/google", { id_token: idToken });
            return response.data;

        } catch (error: any) {

            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec de la connexion Google",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async verifyMe() {
        try {
            const response = await api.get("/auth/client/me")
            return response.data;

        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors du rafraichissement des données de sessions",
                    status: error.response.status
                };
            }

            if (error.request) {
                throw { message: "Serveur inaccessible", status: 0 };
            }

            throw { message: "Une erreur inattendue est survenue", status: 500 };
        }
    }

    static async refreshAccessToken(account_id:string) {
        try {
            const response = await api.post("auth/admin/refresh-access",{
                account_id
            })
            return response.data
        } catch (error: any) {
            if (error.response) {
                throw {
                    message: error.response.data?.message || "Échec lors du rafraichissement du token",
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
