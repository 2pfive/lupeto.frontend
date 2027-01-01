<template>
    <aside class="h-screen p-5 flex flex-col bg-sidebar text-light min-w-65 max-w-65 overflow-y-auto">
        <div class="w-full flex flex-col text-white">
            <!-- Le logo ramène à la page d'accueil du site -->
            <RouterLink :to="{ name: 'home' }" title="Retour à la page d'accueil" aria-label="LupetoPay, page d'accueil"
                class="flex w-full gap-3 items-center rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60">
                <img src="/favicon.svg" class="w-7 h-7 shrink-0" alt="">
                <div class="flex flex-col font-bold">
                    LupetoPay
                    <span class="text-muted text-xs font-semibold">Intégration mobile money</span>
                </div>
            </RouterLink>
            <div class="mt-5">
                <WorkspaceSwitcher />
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
        <div class="flex flex-col flex-1 gap-10 text-xs justify-end w-full h-full">
            <div
                class="-mx-2 bg-primary-dark rounded-sm relative overflow-hidden w-auto h-[45%] p-3 flex flex-col justify-between">
                <img src="/illustrations/2307.w064.n002.501B.p1.501.jpg"
                    class="absolute inset-0 w-full h-full object-cover" alt="Illustration">
                <div class="absolute inset-0 bg-[linear-gradient(to_top,var(--color-primary-dark),transparent)]"></div>
                <div class="relative text-sm z-10 flex flex-col gap-0.5">
                    <span class="text-white font-bold">Besoin d'aide ?</span>
                    <span class="text-white font-semibold">Consultez notre documentation</span>
                </div>
                <button type="button" @click="router.push({ name: 'api-docs' })"
                    class="relative z-10 bg-white text-primary text-xs font-semibold rounded-xs px-3 py-1.5 w-fit cursor-pointer">
                    Voir la doc
                </button>
            </div>

            <div ref="profileMenuRef" class="relative -mx-2">
                <button type="button" @click="isProfileMenuOpen = !isProfileMenuOpen"
                    class="border border-white/15 bg-white/5 backdrop-blur-lg p-3 w-full rounded-sm flex items-center gap-3 cursor-pointer">
                    <UserAvatar :src="user?.avatar" :firstname="user?.firstname" :lastname="user?.lastname" :size="36" />
                    <div class="flex flex-col flex-1 min-w-0 leading-tight text-left [&>span:first-child]:hidden">
                        <span class="text-white font-semibold truncate">Société ABC</span>
                        <span class="text-light truncate">{{ userEmail }}</span>
                        <span class="text-white font-semibold truncate order-first">{{ workspaceName }}</span>
                    </div>
                    <span
                        class="p-1 flex items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur-lg">
                        <ChevronDown :size="14" class="text-light shrink-0 transition-transform duration-150"
                            :class="{ 'rotate-180': isProfileMenuOpen }" />
                    </span>
                </button>

                <div v-if="isProfileMenuOpen"
                    class="absolute bottom-full mb-2 left-0 w-full bg-sidebar border border-white/15 rounded-sm shadow-popup overflow-hidden divide-y divide-white/10 z-20">
                    <button v-for="item in profile_menu_items" :key="item.label" type="button"
                        @click="runProfileAction(item)"
                        class="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-white/5 cursor-pointer"
                        :class="item.danger ? 'text-error' : 'text-light hover:text-white'">
                        <component :is="item.icon" :size="14" />
                        <span>{{ item.label }}</span>
                    </button>
                </div>
            </div>
        </div>
    </aside>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount, type Component } from 'vue';
import { storeToRefs } from 'pinia';
import ButtonSidebar from '../common/buttons/ButtonSidebar.vue';
import ApiIcon from '@iconify-vue/icon-park-outline/api';
import { RouterLink, useRouter } from 'vue-router';
import { ChevronDown, LogOut, Building2, CircleUser } from 'lucide-vue-next';
import CicsTransactionServerZosIcon from '@iconify-vue/carbon/cics-transaction-server-zos';
import useAuthStore from '../../stores/auth';
import useWorkspaceStore from '../../stores/workspace';
import WorkspaceSwitcher from './WorkspaceSwitcher.vue';
import UserAvatar from '../common/avatar/UserAvatar.vue';

interface MenuItem {
    label: string
    path: string,
    icon: string,
    actived?: boolean,
    notLucid?: boolean,
    anotherIcon?: Component
}

interface ProfileMenuItem {
    label: string
    icon: Component
    danger?: boolean
    action: () => unknown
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
        path: "transactions",
        icon: "ChartBarBig",
        notLucid:true,
        anotherIcon:CicsTransactionServerZosIcon
    },
    {
        label: "App marchandes",
        path: "app",
        icon: "ServerCog",
    },
    // {
    //     label: "Mon Profile",
    //     path: "home",
    //     icon: "User",
    //     actived: false
    // },
    {
        label: "Logs & Événements",
        path: "audit",
        icon: "NotepadTextDashed",
    },
    {
        label: "Webhooks",
        path: "webhooks",
        icon: "Webhook"
    },
    {
        label: "API & Doc",
        path: "api-docs",
        icon: "Bolt",
        notLucid: true,
        anotherIcon: ApiIcon
    },
    {
        label: "Console sandbox",
        path: "sandbox-console",
        icon: "Terminal"
    },
    {
        label: "Paramètres",
        path: "settings-workspace",
        icon: "Settings"
    }
]

const profile_menu_items: ProfileMenuItem[] = [
    { label: "Mon profil", icon: CircleUser, action: () => router.push({ name: 'profile' }) },
    { label: "Workspace", icon: Building2, action: () => router.push({ name: 'settings-workspace' }) },
    { label: "Déconnexion", icon: LogOut, danger: true, action: signOut },
]

async function signOut() {
    await authStore.logout()
    workspaceStore.clearWorkspace()
    await router.replace({ name: 'login' })
}

function runProfileAction(item: ProfileMenuItem) {
    isProfileMenuOpen.value = false
    item.action()
}

const isProfileMenuOpen = ref(false)
const profileMenuRef = ref<HTMLElement | null>(null)
const router = useRouter()
const authStore = useAuthStore()
const workspaceStore = useWorkspaceStore()
const { user, workspace } = storeToRefs(authStore)

const workspaceName = computed(() => workspace.value?.name || 'Workspace')
const userEmail = computed(() => user.value?.email || 'Utilisateur non connecté')

function handleClickOutside(event: MouseEvent) {
    if (profileMenuRef.value && !profileMenuRef.value.contains(event.target as Node)) {
        isProfileMenuOpen.value = false
    }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))
</script>
