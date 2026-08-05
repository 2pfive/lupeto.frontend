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
import Login from "../views/Login.vue";
import WorkspaceConfiguration from "../views/WorkspaceConfiguration.vue";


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
        component: Login
    },
    {
        path: "/workspace",
        component: WorkspaceConfiguration,
        name: "workspace-config"
    },
    {
        path: "/dashboard",
        component: Base,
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
                path: "audit",
                component: Audit,
                name: "audit"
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
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})


export default router