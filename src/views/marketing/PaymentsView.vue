<template>
    <div class="pt-[76px]">
        <ProductSubnav title="Paiements" :items="SUBNAV" />

        <div id="apercu">
            <ProductHero eyebrow="MTN MoMo disponible au Congo" title="Encaissez vos clients par Mobile Money."
                tone="Une demande, une confirmation sur le téléphone, un statut définitif."
                lead="Votre serveur envoie un montant et un numéro. Le client valide avec son code secret et vous êtes informé du résultat, sans rien gérer avec l’opérateur.">
                <template #actions>
                    <MkButton :to="LINKS.register" size="lg" arrow>Commencer à encaisser</MkButton>
                    <MkLink :href="LINKS.docPdf" class="px-3 py-2">Lire la documentation</MkLink>
                </template>
                <template #visual>
                    <div class="mk-shadow overflow-hidden rounded-[8px] bg-white ring-1 ring-[var(--mk-border-soft)]">
                        <div class="aspect-[860/490]">
                            <CheckoutVisual />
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

        <!-- Parcours d'un paiement -->
        <section id="collecte" class="border-t border-[var(--mk-border-soft)] py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Collecte Mobile Money" title="Un paiement en quatre temps."
                    tone="Le traitement est asynchrone : seul le statut SUCCESSFUL confirme l’encaissement."
                    :stat="{ value: '30 min', label: 'au plus avant qu’un paiement resté sans réponse passe au statut EXPIRED' }">
                    Une réponse réussie à la création signifie que la demande a été transmise à l’opérateur, pas que le client a payé.
                    Vous suivez ensuite le paiement par webhook ou en le consultant, jusqu’à son issue.
                    <template #action>
                        <MkLink :href="LINKS.docPdf">Voir la référence de l’API</MkLink>
                    </template>
                </SectionIntro>
                <div class="mt-16">
                    <CardCarousel title="Le parcours d’un paiement">
                        <CarouselCard v-for="card in STEPS" :key="card.step" :step="card.label" :title="card.title" :lead="card.lead" :checks="card.checks">
                            <template #visual><PaymentStepVisual :step="card.step" /></template>
                        </CarouselCard>
                    </CardCarousel>
                </div>
            </div>
        </section>

        <!-- Applications marchandes -->
        <section id="applications" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Applications marchandes" title="Une application pour chaque service."
                    tone="Vos boutiques, vos applications et vos guichets restent séparés, dans un même compte.">
                    Chaque application a ses clés, son environnement, son webhook, ses URLs de redirection et sa liste d’adresses IP.
                    Vous choisissez son pays et sa devise à la création.
                </SectionIntro>
                <div v-reveal class="mk-shadow mt-14 overflow-hidden rounded-[8px] bg-white ring-1 ring-[var(--mk-border-soft)]">
                    <div class="aspect-[1180/440]">
                        <AppsVisual />
                    </div>
                </div>
                <div class="mt-14 grid gap-10 md:grid-cols-3">
                    <div v-for="(item, index) in APP_POINTS" :key="item.title" v-reveal="index * 80">
                        <MkIconTile :icon="item.icon" />
                        <p class="mt-5 text-[16px] leading-[1.55] text-[var(--mk-text)]"><span class="mk-strong">{{ item.title }}</span> {{ item.text }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- URLs de redirection -->
        <section id="redirection" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="URLs de redirection" title="Prévoyez le retour de vos clients" reverse
                    :checks="REDIRECT_CHECKS">
                    Déclarez, pour chaque application, l’adresse où renvoyer le client selon l’issue de son paiement.
                    Vous les modifiez à tout moment depuis le tableau de bord.
                    <template #action>
                        <MkButton :to="LINKS.register" variant="secondary" arrow>Configurer une application</MkButton>
                    </template>
                    <template #visual><RedirectVisual /></template>
                </SplitRow>
            </div>
        </section>

        <!-- Opérateurs -->
        <section id="operateurs" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Opérateurs" title="MTN Mobile Money aujourd’hui."
                    tone="Airtel Money arrive sur la même API." />
                <div class="mt-14">
                    <OperatorTabs />
                </div>
            </div>
        </section>

        <DevBand eyebrow="Pour les développeurs" title="Encaissez en trois appels."
            tone="Un token, une demande de paiement, un statut."
            :checks="DEV_CHECKS">
            <template #actions>
                <MkButton :to="{ name: 'developpeurs' }" arrow>Découvrir l’API</MkButton>
                <MkButton :href="LINKS.docPdf" variant="dark-outline">Référence PDF</MkButton>
            </template>
        </DevBand>
    </div>
</template>

<script setup lang="ts">
import { BadgeCheck, Fingerprint, KeyRound, Network, ScanLine, ShieldCheck, Smartphone } from 'lucide-vue-next'
import ProductSubnav from '../../components/marketing/product/ProductSubnav.vue'
import ProductHero from '../../components/marketing/product/ProductHero.vue'
import FeatureColumns from '../../components/marketing/product/FeatureColumns.vue'
import SectionIntro from '../../components/marketing/product/SectionIntro.vue'
import CardCarousel from '../../components/marketing/product/CardCarousel.vue'
import CarouselCard from '../../components/marketing/product/CarouselCard.vue'
import SplitRow from '../../components/marketing/product/SplitRow.vue'
import OperatorTabs from '../../components/marketing/product/OperatorTabs.vue'
import DevBand from '../../components/marketing/product/DevBand.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import MkIconTile from '../../components/marketing/ui/MkIconTile.vue'
import CheckoutVisual from '../../components/marketing/visuals/CheckoutVisual.vue'
import AppsVisual from '../../components/marketing/visuals/AppsVisual.vue'
import PaymentStepVisual from '../../components/marketing/visuals/PaymentStepVisual.vue'
import RedirectVisual from '../../components/marketing/visuals/RedirectVisual.vue'
import { LINKS } from '../../components/marketing/links'
import { vReveal } from '../../components/marketing/reveal'

const SUBNAV = [
    { id: 'apercu', label: 'Aperçu' },
    { id: 'collecte', label: 'Parcours' },
    { id: 'applications', label: 'Applications' },
    { id: 'redirection', label: 'Redirection' },
    { id: 'operateurs', label: 'Opérateurs' },
    { label: 'Documentation', href: LINKS.docPdf },
]

const STRENGTHS = [
    { icon: Smartphone, title: 'Confirmation sur le téléphone', text: 'Le client reçoit la demande de son opérateur et la valide avec son code secret.' },
    { icon: ScanLine, title: 'Opérateur reconnu au numéro', text: 'Vous envoyez seulement le numéro du payeur : l’opérateur est déduit de son préfixe.' },
    { icon: Fingerprint, title: 'Jamais de double débit', text: 'Votre référence de commande sert de clé : une requête renvoyée retrouve le paiement existant.' },
    { icon: BadgeCheck, title: 'Une issue toujours claire', text: 'Chaque paiement se termine en SUCCESSFUL, FAILED ou EXPIRED, puis ne change plus.' },
]

const STEPS = [
    {
        step: 'create' as const, label: '01', title: 'Votre serveur crée la demande',
        lead: 'Un appel avec le montant, le numéro du payeur et votre référence de commande.',
        checks: ['Montant entier, sans décimales', 'Référence unique par commande'],
    },
    {
        step: 'confirm' as const, label: '02', title: 'Le client confirme',
        lead: 'Son opérateur lui envoie la demande ; il la valide sur son téléphone avec son code secret.',
        checks: ['Le code secret n’est jamais saisi sur votre site', 'Aucun appel à l’opérateur de votre côté'],
    },
    {
        step: 'notify' as const, label: '03', title: 'LupétoPay vous prévient',
        lead: 'À la fin du paiement, votre serveur reçoit un webhook signé avec le résultat.',
        checks: ['payment.completed, payment.failed ou payment.expired', 'Jusqu’à 6 tentatives d’envoi'],
    },
    {
        step: 'final' as const, label: '04', title: 'Vous livrez en confiance',
        lead: 'Le statut final ne change plus : livrez la commande au statut SUCCESSFUL, et seulement à ce statut.',
        checks: ['Motif d’échec lisible dans failure.reason', 'Référence opérateur conservée pour le support'],
    },
]

const APP_POINTS = [
    { icon: KeyRound, title: 'Des clés par environnement.', text: 'Une clé sandbox LPSDX dès la création, une clé de production LPPRD après le passage en production.' },
    { icon: Network, title: 'Un webhook par application.', text: 'Chaque application notifie son propre serveur, avec son propre secret de signature.' },
    { icon: ShieldCheck, title: 'Des accès séparés.', text: 'Liste d’adresses IP et URLs de redirection propres à chaque application.' },
]

const REDIRECT_CHECKS = [
    'Trois adresses : succès, annulation et échec',
    'Une configuration propre à chaque application',
    'Chaque modification inscrite au journal d’audit',
]

const DEV_CHECKS = [
    'Token valable 15 minutes, obtenu côté serveur avec votre clé et votre secret',
    'Création idempotente grâce à votre merchant_reference',
    'Webhooks signés en HMAC-SHA256, avec nouvelles tentatives automatiques',
    'Sandbox gratuite avec des numéros de test réussis ou échoués',
]

</script>

<style scoped>
.mk-surface {
    background: var(--mk-bg-soft);
    border-top: 1px solid var(--mk-border-soft);
    border-bottom: 1px solid var(--mk-border-soft);
}
</style>
