<template>
    <div class="pt-[76px]">
        <ProductSubnav title="Sécurité" :items="SUBNAV" />

        <div id="apercu">
            <ProductHero eyebrow="Contrôlé à chaque appel" title="La sécurité intégrée à vos paiements."
                tone="Clés par environnement, adresses IP autorisées, journal d’audit et marchands vérifiés."
                lead="Chaque requête est contrôlée avant d’atteindre l’opérateur : token, adresse IP de l’appelant et environnement de l’application.">
                <template #actions>
                    <MkButton :to="LINKS.register" size="lg" arrow>Créer un compte</MkButton>
                    <MkLink :href="LINKS.docPdf" class="px-3 py-2">Lire la documentation</MkLink>
                </template>
                <template #visual>
                    <div class="mk-shadow mx-auto h-[470px] max-w-[520px] overflow-hidden rounded-[8px] ring-1 ring-[var(--mk-border-soft)] lg:mr-0">
                        <AccessVisual />
                    </div>
                </template>
            </ProductHero>
        </div>

        <section class="pt-6 pb-20 lg:pb-[120px]">
            <div class="mk-container">
                <FeatureColumns :items="STRENGTHS" />
            </div>
        </section>

        <section id="cles" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Clés API" title="Une clé par environnement, révocable à tout moment" :checks="KEY_CHECKS">
                    Votre serveur échange sa clé et son secret contre un token de 15 minutes. Une clé révoquée est refusée
                    immédiatement, même si un token avait déjà été émis.
                    <template #visual><KeysVisual /></template>
                </SplitRow>
            </div>
        </section>

        <section id="ip" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Liste blanche d’IP" title="Seuls vos serveurs peuvent appeler l’API" reverse :checks="IP_CHECKS">
                    En production, seules les adresses ou plages déclarées dans l’application peuvent appeler l’API.
                    Toute autre origine reçoit une erreur 403 IP_NOT_ALLOWED.
                    <template #visual><IpListVisual /></template>
                </SplitRow>
            </div>
        </section>

        <section id="audit" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Journal d’audit" title="Une trace de chaque action sensible" :checks="AUDIT_CHECKS">
                    Création d’application, webhook, adresses IP, URLs de redirection, changement d’environnement :
                    chaque modification est enregistrée avec son auteur.
                    <template #visual><AuditVisual /></template>
                </SplitRow>
            </div>
        </section>

        <section id="kyc" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Vérification KYC" title="Chaque marchand est vérifié avant la production" reverse>
                    Votre demande marchande et votre dossier KYC sont examinés par l’équipe LupétoPay. Vous suivez chaque étape
                    depuis votre profil et corrigez une pièce si elle est refusée.
                    <template #action>
                        <ol class="space-y-4">
                            <li v-for="(step, index) in KYC_STEPS" :key="step.value" class="flex gap-3">
                                <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--mk-brand-50)] text-[12px] text-[var(--mk-brand)]">{{ index + 1 }}</span>
                                <p class="text-[15px] leading-[1.55] text-[var(--mk-text)]"><span class="mk-strong">{{ step.label }}.</span> {{ step.description }}</p>
                            </li>
                        </ol>
                    </template>
                    <template #visual><KycVisual /></template>
                </SplitRow>
            </div>
        </section>

        <section id="compte" class="border-t border-[var(--mk-border-soft)] py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Votre compte" title="Votre accès, protégé lui aussi."
                    tone="Double authentification, sessions sous contrôle et connexion Google." />
                <div class="mt-14 grid gap-10 md:grid-cols-3">
                    <div v-for="(item, index) in ACCOUNT" :key="item.title" v-reveal="index * 80">
                        <MkIconTile :icon="item.icon" />
                        <p class="mt-5 text-[16px] leading-[1.55] text-[var(--mk-text)]"><span class="mk-strong">{{ item.title }}</span> {{ item.text }}</p>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { KeyRound, LogIn, MonitorSmartphone, Server, ShieldCheck, Smartphone, Webhook } from 'lucide-vue-next'
import ProductSubnav from '../../components/marketing/product/ProductSubnav.vue'
import ProductHero from '../../components/marketing/product/ProductHero.vue'
import FeatureColumns from '../../components/marketing/product/FeatureColumns.vue'
import SectionIntro from '../../components/marketing/product/SectionIntro.vue'
import SplitRow from '../../components/marketing/product/SplitRow.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import MkIconTile from '../../components/marketing/ui/MkIconTile.vue'
import AccessVisual from '../../components/marketing/visuals/AccessVisual.vue'
import KeysVisual from '../../components/marketing/visuals/KeysVisual.vue'
import IpListVisual from '../../components/marketing/visuals/IpListVisual.vue'
import AuditVisual from '../../components/marketing/visuals/AuditVisual.vue'
import KycVisual from '../../components/marketing/visuals/KycVisual.vue'
import { LINKS } from '../../components/marketing/links'
import { vReveal } from '../../components/marketing/reveal'
import { KYC_STEPS } from '../../utils/kyc'

const SUBNAV = [
    { id: 'apercu', label: 'Aperçu' },
    { id: 'cles', label: 'Clés API' },
    { id: 'ip', label: 'Adresses IP' },
    { id: 'audit', label: 'Journal d’audit' },
    { id: 'kyc', label: 'KYC' },
    { id: 'compte', label: 'Compte' },
]

const STRENGTHS = [
    { icon: KeyRound, title: 'Sandbox et production séparées', text: 'Une clé sandbox ne voit que les paiements sandbox, une clé de production que ceux de production.' },
    { icon: Server, title: 'Appels serveur uniquement', text: 'L’API n’accepte pas les appels directs depuis un navigateur : votre secret reste sur votre serveur.' },
    { icon: Webhook, title: 'Webhooks signés', text: 'Chaque notification porte une signature HMAC-SHA256 à vérifier avec votre secret de signature.' },
    { icon: ShieldCheck, title: 'Marchands vérifiés', text: 'La production n’ouvre qu’après validation du dossier KYC et de la demande marchande.' },
]

const KEY_CHECKS = [
    'Préfixe LPSDX en sandbox, LPPRD en production',
    'Création, régénération et révocation depuis le tableau de bord',
    'Gestion des clés réservée au propriétaire et aux administrateurs',
]

const IP_CHECKS = [
    'Adresses isolées ou plages CIDR',
    'En production, une liste vide refuse tous les appels',
    'En sandbox, appliquée seulement si vous en définissez une',
]

const AUDIT_CHECKS = [
    'Auteur, date et adresse IP de chaque action',
    'Valeurs avant et après la modification',
    'Consultable par application depuis le tableau de bord',
]

const ACCOUNT = [
    { icon: Smartphone, title: 'Double authentification.', text: 'Un code temporaire de votre application d’authentification est demandé à chaque connexion par mot de passe, avec des codes de secours.' },
    { icon: MonitorSmartphone, title: 'Sessions actives.', text: 'Voyez où votre compte est connecté et fermez les autres sessions en un clic.' },
    { icon: LogIn, title: 'Connexion Google.', text: 'Connectez-vous avec votre compte Google, qui dispose de ses propres protections.' },
]
</script>

<style scoped>
.mk-surface {
    background: var(--mk-bg-soft);
    border-top: 1px solid var(--mk-border-soft);
    border-bottom: 1px solid var(--mk-border-soft);
}
</style>
