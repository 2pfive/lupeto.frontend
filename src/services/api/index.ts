import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import router from "../../router";
import { AuthService } from "../auth";
import useAuthStore from "../../stores/auth";

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true,
    timeout: 10000
});

function getAccessToken(): string | null {
    const raw = localStorage.getItem("auth")
    if (!raw) return null

    try {
        return JSON.parse(raw).accessToken ?? null
    } catch {
        return null
    }
}

//  Request interceptor sur l'instance
api.interceptors.request.use(
    (config) => {

        // const token = getAccessToken()
        // if (token) config.headers.Authorization = `Bearer ${token}`

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    
    (response) => response,

    async (error: AxiosError) => {

        const status = error.response?.status

        const originalRequest = error.config as InternalAxiosRequestConfig & {
            _retry: boolean
        }

        if (status !== 401) {
            return Promise.reject(error)
        }

        // Ne jamais tenter de refresh sur la route de refresh elle-même
        if (originalRequest?.url?.includes("/auth/admin/refresh-access")) {
            return Promise.reject(error);
        }

        // Évite une boucle infinie
        if (originalRequest?._retry) {
            return Promise.reject(error);
        }

        // Ne rien tenter si c'est une route publique

        const currentRoute = router.currentRoute.value

        const requireAuth = currentRoute.matched.some(
            (r) => r.meta.requiresAuth
        );

        if (!requireAuth) return Promise.reject(error)

        try {
            originalRequest._retry = true
            const userAuth=useAuthStore()
            const account_id=userAuth.user?.id
            await AuthService.refreshAccessToken(account_id as string)
            // Le refresh a réussi.
            // Le nouveau token doit maintenant être récupérable
            return api(originalRequest)

        } catch (error) {
            console.error("Refresh token invalide ou expiré");

            await router.push({
                name: "login",
            });

            return Promise.reject(error);
        }

    }
)

export default api;