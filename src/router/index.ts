import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import Home from "../views/Home.vue";
import About from "../views/About.vue";
import Palette from "../views/Palette.vue";
import Base from "../views/dashboard/Base.vue";
import Dashboard from "../views/dashboard/Dashboard.vue";
import Transactions from "../views/dashboard/Transactions.vue";
import AppMarchandes from "../views/dashboard/AppMarchandes.vue";
import Audit from "../views/dashboard/Audit.vue";
import AppMarchandesDetails from "../views/dashboard/AppMarchandesDetails.vue";
import ApiKeysView from "../views/dashboard/ApiKeysView.vue";
import RedirectUrlsView from "../views/dashboard/RedirectUrlsView.vue";
import WhitelistIpsView from "../views/dashboard/WhitelistIpsView.vue";
import ActivityView from "../views/dashboard/ActivityView.vue";
import WorkspaceSettingsView from "../views/dashboard/WorkspaceSettingsView.vue";
import ProfileView from "../views/dashboard/ProfileView.vue";
import OnboardingView from "../views/dashboard/OnboardingView.vue";
import ApiDocsView from "../views/dashboard/ApiDocsView.vue";
import ApiGuideView from "../views/dashboard/ApiGuideView.vue";
import Login from "../views/Login.vue";
import WorkspaceConfiguration from "../views/WorkspaceConfiguration.vue";
import AccetpInvitation from "../views/AccetpInvitation.vue";
import ForcePasswordChange from "../views/ForcePasswordChange.vue";
import useAuthStore from "../stores/auth";

declare module "vue-router" {
    interface RouteMeta {
        requiresAuth?: boolean
    }
}

const routes: RouteRecordRaw[] = [
    {
        path: "/",
        component: Home,
        name: "home"
    },
    {
        path: "/a-propos",
        component: About,
    },
    {
        path: "/palettes",
        component: Palette,
    },
    {
        path: "/login",
        component: Login,
        name: "login"
    },
    {
        path: "/workspace",
        component: WorkspaceConfiguration,
        name: "workspace-config",
        meta: {
            requiresAuth: true
        },
        // Un compte qui a déjà un workspace n'a rien à créer : l'état local peut être périmé
        // (workspace non persisté, ?redirect= ancien…), donc on revérifie auprès du serveur.
        beforeEnter: async (to) => {
            const auth = useAuthStore()
            if (!auth.hasWorkspace) await auth.fetchCurrentUser()
            if (!auth.isAuthenticated) return { name: "login" }
            // ?new=1 : création volontaire d'un workspace supplémentaire
            if (auth.hasWorkspace && to.query.new !== '1') return { name: "dashboard" }
            return true
        }
    },
    {
        path: "/accept-invitation",
        component: AccetpInvitation,
        name: "accept-invitation"
    },
    {
        path: "/changer-mot-de-passe",
        component: ForcePasswordChange,
        name: "force-password",
        meta: {
            requiresAuth: true
        }
    },
    {
        path: "/dashboard",
        component: Base,
        meta: {
            requiresAuth: true
        },
        children: [
            {
                path: "",
                component: Dashboard,
                name: "dashboard"
            },
            {
                path: "transactions",
                component: Transactions,
                name: "transactions"
            },
            {
                path: "app-marchandes",
                component: AppMarchandes,
                name: "app"
            },
            {
                path: "app-marchandes/details/:id",
                component: AppMarchandesDetails,
                name: "app-details"
            },
            {
                path: "notifications",
                component: () => import('../views/dashboard/NotificationsView.vue'),
                name: "notifications"
            },
            {
                path: "audit",
                component: Audit,
                name: "audit"
            },
            {
                path: "console-sandbox",
                component: () => import('../views/dashboard/SandboxConsoleView.vue'),
                name: "sandbox-console"
            },
            {
                path: "webhooks",
                component: () => import('../views/dashboard/WebhooksView.vue'),
                name: "webhooks"
            },
            {
                path: 'api-keys/:id',
                component: ApiKeysView,
                name: "api-keys"
            },
            {
                path: 'redirect-urls/:id',
                component: RedirectUrlsView,
                name: "redirect-urls"
            },
            {
                path: 'whitelist-ips/:id',
                component: WhitelistIpsView,
                name: "whitelist-ips"
            },
            {
                path: 'activity/:id',
                component: ActivityView,
                name: "activity"
            },
            {
                path: 'parametres',
                component: () => import('../views/dashboard/settings/SettingsLayout.vue'),
                redirect: { name: 'settings-workspace' },
                children: [
                    { path: 'workspace', component: WorkspaceSettingsView, name: "settings-workspace" },
                    { path: 'roles', component: () => import('../views/dashboard/settings/RolesPermissionsView.vue'), name: "settings-roles" },
                    { path: 'profil', component: ProfileView, name: "profile" },
                    { path: 'notifications', component: () => import('../views/dashboard/settings/NotificationSettingsView.vue'), name: "settings-notifications" },
                    { path: 'securite', component: () => import('../views/dashboard/settings/SecurityView.vue'), name: "settings-security" },
                ]
            },
            // ancien emplacement : le profil vit désormais dans les Paramètres
            { path: 'profil', redirect: { name: 'profile' } },
            {
                path: 'documentation',
                component: ApiDocsView,
                name: "api-docs"
            },
            {
                path: 'documentation/guide',
                component: ApiGuideView,
                name: "api-guide"
            },
            {
                // point d'entrée : carte « Vérification KYC » de la page profil
                path: 'profil/verification-kyc',
                component: OnboardingView,
                name: "onboarding"
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

/**
 * Garde de navigation.
 * La session réelle repose sur des cookies httpOnly invisibles du front :
 * l'utilisateur persisté sert d'indicateur, et une session expirée est
 * détectée par l'intercepteur axios (401 + échec du refresh), qui vide le
 * store et renvoie ici vers /login.
 */
router.beforeEach((to) => {
    const auth = useAuthStore()
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    if (requiresAuth && !auth.isAuthenticated) {
        return { name: "login", query: { redirect: to.fullPath } }
    }

    const mustChangePassword = auth.isAuthenticated && auth.user?.is_temporary_password === true

    if (mustChangePassword && requiresAuth && to.name !== "force-password") {
        return { name: "force-password" }
    }

    if (to.name === "force-password" && !mustChangePassword) {
        return { name: "dashboard" }
    }

    return true
})

// Un chunk introuvable (serveur de dev ré-optimisé, nouvelle version déployée) laisserait la
// navigation bloquée sans message : on recharge la page cible, qui récupère les bons fichiers.
router.onError((error, to) => {
    if (/Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(String(error?.message))) {
        window.location.assign(to.fullPath)
    }
})

export default router
