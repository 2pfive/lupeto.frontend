<template>
    <aside class="h-full fixed p-5 flex flex-col bg-sidebar text-light">
        <div class="w-full flex flex-col text-white">
            <div class="flex w-full gap-3">
                <span>Logo</span>
                <div class="flex flex-col font-bold">
                    LupetoPay
                    <span class="text-muted text-xs font-semibold">Intégration mobile money</span>
                </div>
            </div>
        </div>
        <nav class="flex flex-col gap-2 py-5">
            <ButtonSidebar v-for="item in menu_items" :label="item.label" :path="item.path" :icon="item.icon"
                :actived="item.actived" :notLucid="item.notLucid">
                <Component v-if="item.notLucid" :is="item.anotherIcon" width="18" height="18"></Component>
            </ButtonSidebar>
            <!-- <div
                class="flex w-full gap-2 p-2 font-semibold text-white text-xs px-4 rounded-xs items-center bg-gradient-brand">
                <LucidIcon name="HousePlug"></LucidIcon>
                Dashboard
            </div> -->
        </nav>
    </aside>
</template>

<script setup lang="ts">
import type { Component } from 'vue';
import ButtonSidebar from '../common/buttons/ButtonSidebar.vue';
import ApiIcon from '@iconify-vue/icon-park-outline/api';
// import LucidIcon from '../common/icon/LucidIcon.vue';

interface MenuItem {
    label: string
    path: string,
    icon: string,
    actived?: boolean,
    notLucid?: boolean,
    anotherIcon?: Component
}

const menu_items: MenuItem[] = [
    {
        label: "Dashboard",
        path: "dashboard",
        icon: "HousePlug"
    },
    // {
    //     label: "Paiements",
    //     path: "home",
    //     icon: "ArrowLeftRight"
    // },
    {
        label: "Transactions",
        path: "home",
        icon: "ChartBarBig"
    },
    {
        label: "Applications marchandes",
        path: "home",
        icon: "ServerCog",
        actived: false
    },
    // {
    //     label: "Mon Profile",
    //     path: "home",
    //     icon: "User",
    //     actived: false
    // },
    {
        label: "Logs & Événements",
        path: "home",
        icon: "NotepadTextDashed",
        actived: false
    },
    {
        label: "Webhooks",
        path: "home",
        icon: "Webhook",
        actived: false
    },
    {
        label: "API & Doc",
        path: "home",
        icon: "Bolt",
        notLucid: true,
        actived: false,
        anotherIcon: ApiIcon
    },
    {
        label: "Paramètres",
        path: "home",
        icon: "Bolt",
        actived: false
    }
]
</script>