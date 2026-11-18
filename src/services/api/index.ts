import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { AuthService } from "../auth";
import useAuthStore from "../../stores/auth";

/**
 * Le router est chargé à la demande, et non au niveau module : le router
 * importe les vues, qui importent les services, qui importeraient ce
 * fichier — la boucle laissait les composants du router non initialisés
 * (« Cannot access 'X' before initialization ») et empêchait la page de
 * démarrer. L'intercepteur étant asynchrone, un import dynamique suffit.
 */
async function getRouter() {
    return (await import("../../router")).default
}

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true,
    timeout: 10000
});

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

        // Ne jamais tenter de refresh sur la route de refresh elle-même.
        // Pas de slash initial dans le motif : AuthService appelle
        // api.post("auth/admin/refresh-access"), sans slash.
        if (originalRequest?.url?.includes("auth/admin/refresh-access")) {
            return Promise.reject(error);
        }

        // Évite une boucle infinie
        if (originalRequest?._retry) {
            return Promise.reject(error);
        }

        // Ne rien tenter si c'est une route publique

        const router = await getRouter()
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

            // Sans cela, l'utilisateur persisté laisserait la garde de
            // navigation renvoyer vers le dashboard.
            useAuthStore().clearSession()

            await router.push({
                name: "login",
                query: { redirect: currentRoute.fullPath },
            });

            return Promise.reject(error);
        }

    }
)

export default api;