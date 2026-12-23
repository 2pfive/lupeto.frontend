<template>
    <footer class="relative bg-[var(--mk-bg-soft)]">
        <div class="mk-rule mk-rule--dashed"></div>
        <div class="mk-container">
            <div class="grid grid-cols-2 md:grid-cols-4">
                <div v-for="(group, index) in groups" :key="index"
                    class="py-10 pr-4 md:px-4 md:py-[72px] md:first:pl-4"
                    :class="index > 0 ? 'md:border-l md:border-dashed md:border-[var(--mk-border)]' : ''">
                    <section v-for="column in group" :key="column.title" class="mb-10 last:mb-0">
                        <h2 class="mb-4 text-[15px] font-[500] text-[var(--mk-ink)]">{{ column.title }}</h2>
                        <ul class="flex flex-col gap-[9px]">
                            <li v-for="link in column.links" :key="link.label">
                                <NavAnchor :link="link" class="text-[15px] text-[var(--mk-text)] transition-colors hover:text-[var(--mk-ink)]">
                                    {{ link.label }}
                                </NavAnchor>
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </div>
        <div class="mk-rule mk-rule--dashed"></div>
        <div class="mk-container flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
            <MkLogo :size="22" />
            <p class="text-[14px] text-[var(--mk-muted)]">© {{ year }} LupétoPay. Paiements Mobile Money pour l’Afrique centrale et de l’Ouest.</p>
        </div>
    </footer>
</template>

<script setup lang="ts">
import NavAnchor from './NavAnchor.vue'
import MkLogo from '../ui/MkLogo.vue'
import { MENUS, type NavColumn } from './navigation'
import { LINKS } from '../links'

const menu = (id: string) => MENUS.find((m) => m.id === id)!
const flatten = (id: string, title: string): NavColumn => {
    const seen = new Set<string>()
    const links = menu(id).columns.flatMap((c) => c.links).filter((l) => !seen.has(l.label) && seen.add(l.label))
    return { title, links }
}

const groups: NavColumn[][] = [
    [flatten('produits', 'Produits')],
    [flatten('solutions', 'Solutions')],
    [flatten('developpeurs', 'Développeurs')],
    [
        { title: 'Compte', links: [{ label: 'Créer un compte', to: LINKS.register }, { label: 'Se connecter', to: LINKS.login }, { label: 'Tableau de bord', to: LINKS.dashboard }] },
        { title: 'Sécurité', links: [{ label: 'Sécurité et conformité', to: { name: 'securite' } }, { label: 'Vérification KYC', to: { name: 'securite', hash: '#kyc' } }] },
    ],
]

const year = new Date().getFullYear()
</script>
