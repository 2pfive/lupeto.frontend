import axios from "axios";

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

        const token = localStorage.getItem("token")
        if (token) config.headers.Authorization = `Bearer ${token}`

        return config;
    },
    (error) => Promise.reject(error)
);

// api.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         const status = error.response?.status

//         if (status === 401) {
//             const currentRoute = router.currentRoute.value

//             //  check si la route actuelle est protégée
//             const requiresAuth = currentRoute.matched.some(
//                 (r) => r.meta.requiresAuth
//             )

//             if (requiresAuth) {
//                 console.log("Non authentifié sur une route protégée")

//                 const store = useStore()
//                 store.logout()

//                 redirectTo(router, {
//                     name: "login"
//                 })
//             }
//         }

//         return Promise.reject(error)
//     }
// )

export default api;