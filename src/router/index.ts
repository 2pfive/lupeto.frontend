import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import Home from "../views/Home.vue";
import Palette from "../views/Palette.vue";
import App from "../App.vue";


const routes: RouteRecordRaw[] = [
    {
        path: "/",
        component: App,
        children: [
            {
                path: "",
                component: Home,
            },
            {
                path: "palettes",
                component: Palette,
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})


export default router