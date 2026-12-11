<template>
    <main class="relative w-full flex-1 min-h-0 overflow-y-auto bg-white">
        <div class="w-full px-5 py-5 flex flex-col gap-4">
            <header class="flex flex-col gap-1">
                <h1 class="text-xl font-bold text-main">Paramètres</h1>
                <p class="text-xs text-muted">Gérez votre workspace, les accès de votre équipe et la sécurité de votre compte.</p>
            </header>

            <div class="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4 lg:gap-5">
                <nav aria-label="Sections des paramètres" class="flex md:flex-col gap-3 md:self-start md:sticky md:top-0 overflow-x-auto">
                    <div v-for="group in groups" :key="group.title" class="flex md:flex-col gap-0.5 md:w-full">
                        <span class="hidden md:block px-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-light">{{ group.title }}</span>
                        <RouterLink v-for="item in group.items" :key="item.name" :to="{ name: item.name }"
                            class="flex items-center gap-2 px-3 py-2 rounded-xs text-xs font-semibold whitespace-nowrap transition-colors"
                            :class="isActive(item.name)
                                ? 'bg-primary text-white'
                                : 'text-muted hover:bg-[var(--color-surface-hover)] hover:text-main'"
                            :aria-current="isActive(item.name) ? 'page' : undefined">
                            <component :is="item.icon" :size="15" class="shrink-0"  />
                            {{ item.label }}
                        </RouterLink>
                    </div>
                </nav>

                <div class="min-w-0 md:border-l border-default md:pl-5">
                    <div class="w-full max-w-3xl mx-auto px-6 flex flex-col gap-6">
                        <RouterView />
                    </div>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { Bell, CircleUser, ShieldCheck, ShieldHalf, Users } from 'lucide-vue-next';

const route = useRoute()

const groups = [
    {
        title: 'Workspace',
        items: [
            { name: 'settings-workspace', label: 'Membres et accès', icon: Users },
            { name: 'settings-roles', label: 'Rôles et permissions', icon: ShieldHalf },
            { name: 'settings-notifications', label: 'Notifications', icon: Bell },
        ],
    },
    {
        title: 'Compte',
        items: [
            { name: 'settings-security', label: 'Sécurité', icon: ShieldCheck },
            { name: 'profile', label: 'Mon profil', icon: CircleUser },
        ],
    },
]

const isActive = (name: string) => route.name === name
</script>
