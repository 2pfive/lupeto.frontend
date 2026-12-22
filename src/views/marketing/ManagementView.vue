<template>
    <div class="pt-[76px]">
        <ProductSubnav title="Gestion" :items="SUBNAV" />

        <div id="apercu">
            <ProductHero stacked eyebrow="Tableau de bord" title="Pilotez vos encaissements au quotidien."
                tone="Volumes, taux de succès et opérateurs, application par application."
                lead="Un seul espace pour suivre vos paiements, retrouver une transaction, gérer votre équipe et rester informé de ce qui compte.">
                <template #actions>
                    <MkButton :to="LINKS.register" size="lg" arrow>Créer un compte</MkButton>
                    <MkLink :to="LINKS.login" class="px-3 py-2">Se connecter</MkLink>
                </template>
                <template #visual>
                    <div class="mk-shadow overflow-hidden rounded-[8px] bg-white/70 ring-1 ring-[var(--mk-border-soft)] backdrop-blur">
                        <div class="aspect-[1180/560]">
                            <DashboardVisual />
                        </div>
                    </div>
                </template>
            </ProductHero>
        </div>

        <section class="pt-6 pb-20 lg:pb-[120px]">
            <div class="mk-container">
                <FeatureColumns :items="STRENGTHS" />
            </div>
        </section>

        <!-- Transactions -->
        <section id="transactions" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Transactions" title="Retrouvez n’importe quel paiement en quelques secondes" :checks="TX_CHECKS">
                    Recherchez une référence ou un numéro, filtrez par statut, environnement ou application, puis ouvrez le détail
                    d’un paiement : montant, payeur, opérateur et historique complet de ses statuts.
                    <template #visual><TransactionDetailVisual /></template>
                </SplitRow>
            </div>
        </section>

        <!-- Équipes -->
        <section id="equipes" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Équipes et rôles" title="Travaillez à plusieurs, chacun avec les bons droits" reverse>
                    Invitez vos collaborateurs par e-mail et attribuez-leur un rôle. Le propriétaire garde le contrôle total
                    du workspace ; administrateurs et développeurs n’ont accès qu’à ce dont ils ont besoin.
                    <template #visual><TeamVisual /></template>
                </SplitRow>

                <div v-reveal class="mt-16">
                        <div class="relative overflow-x-auto rounded-[6px] ring-1 ring-[var(--mk-border-soft)]">
                        <table class="w-full min-w-[640px] text-left text-[14.5px]">
                            <caption class="sr-only">Droits de chaque rôle du workspace</caption>
                            <thead>
                                <tr class="bg-[var(--mk-bg-soft)] text-[13.5px]">
                                    <th scope="col" class="px-5 py-3.5 font-[450] text-[var(--mk-muted)]">Ce que chaque rôle peut faire</th>
                                    <th v-for="role in ROLES" :key="role" scope="col" class="w-[150px] px-5 py-3.5 text-center font-[500] text-[var(--mk-ink)]">{{ role }}</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="row in RIGHTS" :key="row.label" class="border-t border-[var(--mk-border-soft)]">
                                    <th scope="row" class="px-5 py-3.5 font-[400] text-[var(--mk-text)]">{{ row.label }}</th>
                                    <td v-for="(allowed, index) in row.roles" :key="index" class="px-5 py-3.5 text-center">
                                        <span v-if="allowed" class="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--mk-brand-50)] text-[var(--mk-brand)]">
                                            <Check :size="12" :stroke-width="2.5" /><span class="sr-only">Oui</span>
                                        </span>
                                        <span v-else class="text-[var(--mk-quiet)]">—<span class="sr-only">Non</span></span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Notifications -->
        <section id="notifications" class="border-t border-[var(--mk-border-soft)] py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Notifications" title="Les bonnes informations aux bonnes personnes" :checks="NOTIF_CHECKS">
                    Choisissez les notifications que reçoivent tous les membres du workspace. Les autres restent réservées au
                    propriétaire et aux personnes concernées.
                    <template #visual><NotificationVisual /></template>
                </SplitRow>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { Activity, AppWindow, History, PieChart, Check } from 'lucide-vue-next'
import ProductSubnav from '../../components/marketing/product/ProductSubnav.vue'
import ProductHero from '../../components/marketing/product/ProductHero.vue'
import FeatureColumns from '../../components/marketing/product/FeatureColumns.vue'
import SplitRow from '../../components/marketing/product/SplitRow.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import DashboardVisual from '../../components/marketing/visuals/DashboardVisual.vue'
import TransactionDetailVisual from '../../components/marketing/visuals/TransactionDetailVisual.vue'
import TeamVisual from '../../components/marketing/visuals/TeamVisual.vue'
import NotificationVisual from '../../components/marketing/visuals/NotificationVisual.vue'
import { LINKS } from '../../components/marketing/links'
import { vReveal } from '../../components/marketing/reveal'

const SUBNAV = [
    { id: 'apercu', label: 'Aperçu' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'equipes', label: 'Équipes' },
    { id: 'notifications', label: 'Notifications' },
]

const STRENGTHS = [
    { icon: Activity, title: 'Vos indicateurs clés', text: 'Nombre de transactions, volume encaissé, taux de succès et part des paiements échoués.' },
    { icon: PieChart, title: 'Répartition par opérateur', text: 'Voyez d’un coup d’œil quels opérateurs portent vos encaissements.' },
    { icon: AppWindow, title: 'Application par application', text: 'Filtrez par application et par environnement, sandbox ou production.' },
    { icon: History, title: 'L’historique de chaque paiement', text: 'Chaque changement de statut est daté, avec sa source : votre requête ou l’opérateur.' },
]

const TX_CHECKS = [
    'Recherche par référence ou par numéro',
    'Filtres par statut, environnement et application',
    'Référence opérateur conservée pour vos réclamations',
]

const ROLES = ['Propriétaire', 'Administrateur', 'Développeur']

// Matrice réelle des permissions (role_matrix.sql) ; le propriétaire a toutes les permissions.
const RIGHTS = [
    { label: 'Consulter les applications, clés API et webhooks', roles: [true, true, true] },
    { label: 'Utiliser la sandbox', roles: [true, true, true] },
    { label: 'Créer et modifier des applications', roles: [true, true, false] },
    { label: 'Créer, régénérer et révoquer des clés API', roles: [true, true, false] },
    { label: 'Configurer les webhooks', roles: [true, true, false] },
    { label: 'Demander le passage en production', roles: [true, true, false] },
    { label: 'Inviter et retirer des membres', roles: [true, true, false] },
    { label: 'Supprimer une application', roles: [true, false, false] },
]

const NOTIF_CHECKS = [
    'Mises en production, suppressions d’applications, paiements, dossier KYC',
    'Partage avec tout le workspace, catégorie par catégorie',
    'Marquez vos notifications comme lues ou supprimez-les',
]
</script>

<style scoped>
.mk-surface {
    background: var(--mk-bg-soft);
    border-top: 1px solid var(--mk-border-soft);
    border-bottom: 1px solid var(--mk-border-soft);
}
</style>
