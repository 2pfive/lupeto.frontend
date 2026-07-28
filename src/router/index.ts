import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import Home from "../views/Home.vue";
import About from "../views/About.vue";
import Palette from "../views/Palette.vue";
import App from "../App.vue";
import Base from "../views/dashboard/Base.vue";
import Dashboard from "../views/dashboard/Dashboard.vue";


const routes: RouteRecordRaw[] = [
    {
        path: "/",
        component: App,
        children: [
            {
                path: "",
                component: Home,
                name:"home"
            },
            {
                path: "a-propos",
                component: About,
            },
            {
                path: "palettes",
                component: Palette,
            },
            {
                path: "dashboard",
                component: Base,
                children: [
                    {
                        path: "",
                        component: Dashboard,
                        name:"dashboard"
                    }
                ]
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})


export default router