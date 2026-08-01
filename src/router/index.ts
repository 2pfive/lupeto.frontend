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
        path: "/dashboard",
        component: Base,
        children: [
            {
                path: "",
                component: Dashboard,
                name: "dashboard"
            },
            {
                path:"transactions",
                component:Transactions,
                name:"transactions"
            },
            {
                path:"app-marchandes",
                component:AppMarchandes,
                name:"app"
            },
            {
                path:"app-marchandes/details/:id",
                component:AppMarchandesDetails,
                name:"app-details"
            },
            {
                path:"audit",
                component:Audit,
                name:"audit"
            },
            {
                path:'api-keys/:id',
                component:ApiKeysView,
                name:"api-keys"
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})


export default router