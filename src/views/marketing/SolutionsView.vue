<template>
    <div class="pt-[76px]">
        <ProductSubnav title="Solutions" :items="SUBNAV" />

        <div id="apercu">
            <ProductHero stacked eyebrow="Solutions" title="Une solution pour chaque activité."
                tone="Encaissez par Mobile Money là où vos clients paient : en ligne, dans une application, à la livraison ou au guichet."
                lead="Du commerçant indépendant à l’entreprise multiservice, la même API et le même tableau de bord s’adaptent à votre façon de vendre.">
                <template #actions>
                    <MkButton :to="LINKS.register" size="lg" arrow>Démarrer maintenant</MkButton>
                    <MkLink :href="LINKS.docPdf" class="px-3 py-2">Lire la documentation</MkLink>
                </template>
                <template #visual>
                    <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <li v-for="item in CASES" :key="item.id">
                            <RouterLink :to="{ hash: `#${item.id}` }"
                                class="group mk-shadow flex h-full flex-col rounded-[6px] bg-white p-6 ring-1 ring-[var(--mk-border-soft)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-[var(--mk-brand-100)]">
                                <span class="flex h-10 w-10 items-center justify-center rounded-[6px] text-white" :style="{ background: item.color }">
                                    <component :is="item.icon" :size="19" />
                                </span>
                                <p class="mt-5 text-[17px] text-[var(--mk-ink)]">{{ item.name }}</p>
                                <p class="mt-1.5 flex-1 text-[14.5px] leading-[1.55] text-[var(--mk-muted)]">{{ item.short }}</p>
                                <span class="mt-5 inline-flex items-center text-[14.5px] font-[500] text-[var(--mk-brand)]">Découvrir<MkArrow /></span>
                            </RouterLink>
                        </li>
                    </ul>
                </template>
            </ProductHero>
        </div>

        <section v-for="(item, index) in CASES" :id="item.id" :key="item.id" class="py-20 lg:py-[120px]"
            :class="index % 2 === 0 ? 'mk-surface' : 'border-t border-[var(--mk-border-soft)]'">
            <div class="mk-container">
                <div class="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
                    <div v-reveal>
                        <p class="text-[15px] font-[500]" :style="{ color: item.color }">{{ item.name }}</p>
                        <h2 class="mk-h2 mt-3">{{ item.title }}</h2>
                    </div>
                    <p v-reveal="80" class="mk-lead">{{ item.lead }}</p>
                </div>
                <div v-reveal class="mk-shadow mt-12 overflow-hidden rounded-[8px] bg-white ring-1 ring-[var(--mk-border-soft)]">
                    <div class="aspect-[1200/500]">
                        <UseCaseScene :kind="item.id" />
                    </div>
                </div>
                <div class="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                    <CheckList :items="item.checks" class="grid gap-x-10 md:grid-cols-3 md:space-y-0" />
                    <MkButton :to="item.cta.to" variant="secondary" arrow>{{ item.cta.label }}</MkButton>
                </div>
            </div>
        </section>

        <!-- Profils d'entreprise -->
        <section class="border-t border-[var(--mk-border-soft)] py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Pour toutes les tailles" title="Commencez seul, grandissez en équipe."
                    tone="Le même compte accompagne votre activité, d’une application à plusieurs services." />
                <div class="mt-14 grid gap-6 lg:grid-cols-2">
                    <article v-for="(profile, index) in PROFILES" :id="profile.id" :key="profile.id" v-reveal="index * 100"
                        class="flex flex-col rounded-[6px] p-8 ring-1 ring-[var(--mk-border-soft)] lg:p-10"
                        :class="index === 0 ? 'bg-white' : 'mk-profile-dark'">
                        <MkIconTile :icon="profile.icon" :dark="index === 1" />
                        <h3 class="mk-h3 mt-6" :class="index === 1 ? 'text-white' : ''">{{ profile.title }}</h3>
                        <p class="mt-3 text-[16px] leading-[1.6]" :class="index === 1 ? 'text-[var(--mk-dark-text)]' : 'text-[var(--mk-muted)]'">{{ profile.text }}</p>
                        <CheckList class="mt-7 flex-1" :items="profile.checks" :dark="index === 1" />
                        <div class="mt-8">
                            <MkLink :to="profile.link.to" :dark="index === 1">{{ profile.link.label }}</MkLink>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Bike, Building2, GraduationCap, ShoppingBag, Smartphone, Store } from 'lucide-vue-next'
import ProductSubnav from '../../components/marketing/product/ProductSubnav.vue'
import ProductHero from '../../components/marketing/product/ProductHero.vue'
import SectionIntro from '../../components/marketing/product/SectionIntro.vue'
import CheckList from '../../components/marketing/product/CheckList.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import MkArrow from '../../components/marketing/ui/MkArrow.vue'
import MkIconTile from '../../components/marketing/ui/MkIconTile.vue'
import UseCaseScene from '../../components/marketing/visuals/UseCaseScene.vue'
import { LINKS } from '../../components/marketing/links'
import { vReveal } from '../../components/marketing/reveal'

const SUBNAV = [
    { id: 'e-commerce', label: 'E-commerce' },
    { id: 'applications-mobiles', label: 'Applications mobiles' },
    { id: 'livraison', label: 'Livraison' },
    { id: 'education', label: 'Éducation' },
    { id: 'independants', label: 'Indépendants' },
    { id: 'multiservices', label: 'Multiservices' },
]

const CASES = [
    {
        id: 'e-commerce' as const, name: 'E-commerce', icon: ShoppingBag, color: '#562ae6',
        short: 'Encaissez au moment de la commande, sur votre site.',
        title: 'Vendez en ligne et encaissez au moment de la commande',
        lead: 'Votre site crée la demande de paiement quand le client valide son panier. Il confirme sur son téléphone et votre serveur reçoit le résultat par webhook.',
        checks: ['Votre numéro de commande sert de référence : jamais de double débit', 'URLs de retour en cas de succès, d’annulation ou d’échec', 'Commande expédiée seulement au statut SUCCESSFUL'],
        cta: { label: 'Découvrir la collecte', to: { name: 'paiements' } },
    },
    {
        id: 'applications-mobiles' as const, name: 'Applications mobiles', icon: Smartphone, color: '#2563eb',
        short: 'Faites payer dans votre application, sans exposer votre secret.',
        title: 'Faites payer dans votre application mobile',
        lead: 'Votre application transmet la commande à votre serveur, qui appelle LupétoPay. Le secret de votre clé ne quitte jamais votre infrastructure.',
        checks: ['Secret conservé sur votre serveur, jamais dans l’application', 'Statuts clairs à afficher : en cours, réussi, échoué, expiré', 'Numéros de test pour valider chaque écran en sandbox'],
        cta: { label: 'Voir l’API', to: { name: 'developpeurs' } },
    },
    {
        id: 'livraison' as const, name: 'Livraison et commandes', icon: Bike, color: '#ea580c',
        short: 'Encaissez à la remise, sans manipuler d’espèces.',
        title: 'Encaissez à la livraison, sans manipuler d’espèces',
        lead: 'À la remise de la commande, votre système envoie la demande au numéro du client. Le livreur voit le paiement confirmé avant de repartir.',
        checks: ['Demande envoyée au numéro du client, opérateur reconnu automatiquement', 'Statut EXPIRED après 30 minutes sans réponse', 'Chaque paiement retrouvé dans le tableau de bord'],
        cta: { label: 'Voir le tableau de bord', to: { name: 'gestion' } },
    },
    {
        id: 'education' as const, name: 'Éducation', icon: GraduationCap, color: '#0d9488',
        short: 'Simplifiez le paiement des frais de scolarité.',
        title: 'Simplifiez le paiement des frais de scolarité',
        lead: 'Les familles règlent depuis leur téléphone. L’établissement retrouve chaque paiement grâce à sa référence et suit les encaissements au quotidien.',
        checks: ['Une référence par élève et par échéance', 'Montants en XAF ou XOF selon le pays de l’application', 'Rôles distincts pour l’équipe administrative'],
        cta: { label: 'Voir les rôles', to: { name: 'gestion', hash: '#equipes' } },
    },
]

const PROFILES = [
    {
        id: 'independants', icon: Store, title: 'Commerçants indépendants',
        text: 'Créez votre compte et une application, testez en sandbox, puis passez en production une fois votre dossier validé.',
        checks: ['Une application suffit pour commencer', 'Tests en sandbox, sans argent réel', 'Notifications de vos paiements de production'],
        link: { label: 'Créer un compte', to: LINKS.register },
    },
    {
        id: 'multiservices', icon: Building2, title: 'Entreprises multiservices',
        text: 'Séparez chaque activité dans sa propre application et donnez à chaque membre de l’équipe les droits dont il a besoin.',
        checks: ['Une application par service, avec ses clés et son webhook', 'Rôles propriétaire, administrateur et développeur', 'Journal d’audit des actions sensibles'],
        link: { label: 'Découvrir la gestion', to: { name: 'gestion' } },
    },
]
</script>

<style scoped>
.mk-surface {
    background: var(--mk-bg-soft);
    border-top: 1px solid var(--mk-border-soft);
    border-bottom: 1px solid var(--mk-border-soft);
}

.mk-profile-dark {
    background:
        radial-gradient(60% 80% at 100% 0%, rgba(139, 104, 242, 0.3), transparent 70%),
        var(--mk-dark);
}
</style>
