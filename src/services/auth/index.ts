import api from "../api";

export class AuthService {

    static async Login(email: string, password: string) {
        if (!email || !password) {
            throw { message: "Email et mot de passe requis", status: 400 };
        }

        try {
            const response = await api.post("/auth/client/login", { email, password });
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
