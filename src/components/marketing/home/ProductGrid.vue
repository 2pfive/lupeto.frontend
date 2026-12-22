<template>
    <section id="produits" class="relative py-20 lg:py-[120px]">
        <div class="mk-container">
            <MkHeading class="max-w-[820px]">
                <template #title>Tout ce qu’il faut pour encaisser avec le Mobile Money.</template>
                Des outils pensés pour fonctionner ensemble&nbsp;: accepter les paiements, suivre chaque statut, tester
                sans risque et protéger l’accès à votre compte.
            </MkHeading>

            <div class="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-3">
                <MkFeatureCard v-for="(feature, index) in FEATURES" :key="feature.id" v-reveal="(index % 3) * 80"
                    :title="feature.title" :class="[feature.span, feature.height]" @expand="openId = feature.id">
                    <div class="absolute inset-0"><component :is="feature.visual" /></div>
                </MkFeatureCard>
            </div>
        </div>

        <MkDialog :open="!!opened" :title="opened?.title ?? ''" @close="openId = null">
            <template v-if="opened">
                <p class="mt-4 text-[17px] leading-[1.55] text-[var(--mk-text)]">{{ opened.detail }}</p>
                <ul class="mt-6 flex flex-col gap-3 border-t border-[var(--mk-border-soft)] pt-6">
                    <li v-for="point in opened.points" :key="point" class="flex gap-3 text-[16px] leading-[1.5] text-[var(--mk-text)]">
                        <Check :size="18" :stroke-width="2.2" class="mt-[3px] shrink-0 text-[var(--mk-brand)]" />
                        <span>{{ point }}</span>
                    </li>
                </ul>
                <MkButton class="mt-8" :to="opened.link" arrow>{{ opened.cta }}</MkButton>
            </template>
        </MkDialog>
    </section>
</template>

<script setup lang="ts">
import { computed, markRaw, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { Check } from 'lucide-vue-next'
import MkHeading from '../ui/MkHeading.vue'
import MkFeatureCard from '../ui/MkFeatureCard.vue'
import MkDialog from '../ui/MkDialog.vue'
import MkButton from '../ui/MkButton.vue'
import CheckoutVisual from '../visuals/CheckoutVisual.vue'
import WebhookVisual from '../visuals/WebhookVisual.vue'
import SandboxVisual from '../visuals/SandboxVisual.vue'
import AccessVisual from '../visuals/AccessVisual.vue'
import AfricaMapVisual from '../visuals/AfricaMapVisual.vue'
import AppsVisual from '../visuals/AppsVisual.vue'
import { vReveal } from '../reveal'

interface Feature {
    id: string
    title: string
    span: string
    height: string
    visual: unknown
    detail: string
    points: string[]
    cta: string
    link: RouteLocationRaw
}

const FEATURES: Feature[] = [
    {
        id: 'collecte',
        title: 'Acceptez les paiements Mobile Money depuis votre site ou votre application',
        span: 'lg:col-span-2',
        height: 'h-[560px] sm:h-[600px] lg:h-[640px]',
        visual: markRaw(CheckoutVisual),
        detail: 'Votre serveur crée une demande de paiement avec le montant et le numéro du client. Le client reçoit la demande sur son téléphone et la confirme avec son code PIN : vous êtes informé du résultat dès qu’il est connu.',
        points: [
            'MTN MoMo disponible au Congo, Airtel Money en préparation.',
            'Une référence de commande unique par paiement : une même requête renvoyée ne débite jamais deux fois.',
            'Statuts explicites : PENDING, PROCESSING, puis SUCCESSFUL, FAILED ou EXPIRED.',
        ],
        cta: 'Découvrir la collecte',
        link: { name: 'paiements' },
    },
    {
        id: 'webhooks',
        title: 'Recevez chaque statut en temps réel',
        span: '',
        height: 'h-[560px] sm:h-[600px] lg:h-[640px]',
        visual: markRaw(WebhookVisual),
        detail: 'Dès qu’un paiement aboutit, échoue ou expire, LupétoPay envoie un message signé à l’adresse de votre choix. Votre serveur met la commande à jour sans interroger l’API en boucle.',
        points: [
            'Trois événements : payment.completed, payment.failed et payment.expired.',
            'Signature HMAC-SHA256 dans l’en-tête LupetoPay-Signature, avec horodatage.',
            'Six tentatives au total si votre serveur ne répond pas : après 30 s, 2 min, 10 min, 1 h et 6 h.',
        ],
        cta: 'Voir les webhooks',
        link: { name: 'developpeurs', hash: '#webhooks' },
    },
    {
        id: 'sandbox',
        title: 'Testez en sandbox, passez en production le moment venu',
        span: '',
        height: 'h-[540px] lg:h-[600px]',
        visual: markRaw(SandboxVisual),
        detail: 'Chaque application dispose d’un environnement sandbox, avec ses propres clés, pour développer et tester votre intégration sans argent réel. La production s’ouvre une fois votre dossier validé.',
        points: [
            'Clés distinctes : LPSDX-… en sandbox, LPPRD-… en production.',
            'Des numéros de test renvoient un paiement réussi ou échoué.',
            'Production : dossier KYC et demande marchande validés, au moins une adresse IP autorisée.',
        ],
        cta: 'Découvrir la sandbox',
        link: { name: 'developpeurs', hash: '#sandbox' },
    },
    {
        id: 'acces',
        title: 'Gardez la main sur qui peut appeler votre compte',
        span: '',
        height: 'h-[540px] lg:h-[600px]',
        visual: markRaw(AccessVisual),
        detail: 'Les appels à l’API passent par un token de courte durée, obtenu depuis votre serveur avec la clé et le secret de l’application. En production, seules les adresses IP que vous avez déclarées sont acceptées.',
        points: [
            'Token valable 15 minutes, à générer côté serveur uniquement.',
            'Liste blanche d’adresses IP par application : sinon, réponse 403 IP_NOT_ALLOWED.',
            'Journal d’audit des actions sensibles et rôles adaptés à chaque membre de l’équipe.',
        ],
        cta: 'Voir la sécurité',
        link: { name: 'securite' },
    },
    {
        id: 'marches',
        title: 'Préparez votre activité pour plusieurs marchés',
        span: '',
        height: 'h-[540px] lg:h-[600px]',
        visual: markRaw(AfricaMapVisual),
        detail: 'Chaque application est rattachée à un pays et à sa devise. Le paiement Mobile Money est disponible aujourd’hui au Congo avec MTN MoMo.',
        points: [
            'Pays configurables : Congo, Cameroun, Gabon (XAF), Côte d’Ivoire et Sénégal (XOF).',
            'MTN MoMo disponible au Congo ; Airtel Money annoncé.',
            'Une application par marché, avec ses propres clés et réglages.',
        ],
        cta: 'Voir les moyens de paiement',
        link: { name: 'paiements', hash: '#operateurs' },
    },
    {
        id: 'applications',
        title: 'Gérez toutes vos applications depuis un seul espace',
        span: 'lg:col-span-3',
        height: 'h-[420px] sm:h-[480px] lg:h-[540px]',
        visual: markRaw(AppsVisual),
        detail: 'Un espace LupétoPay peut regrouper plusieurs applications marchandes : une boutique, un service de livraison, une application mobile… Chacune a ses clés, son webhook, ses URLs de redirection et sa liste d’adresses IP.',
        points: [
            'Tableau de bord : volumes, taux de succès et transactions de chaque application.',
            'Membres invités avec des rôles et des permissions précises.',
            'Journal d’audit et notifications pour suivre ce qui change dans votre espace.',
        ],
        cta: 'Découvrir le tableau de bord',
        link: { name: 'gestion' },
    },
]

const openId = ref<string | null>(null)
const opened = computed(() => FEATURES.find((f) => f.id === openId.value) ?? null)
</script>
