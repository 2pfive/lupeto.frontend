<template>
    <!-- Section sombre « développeurs » : schéma d'intégration, vague, chiffres et trois façons d'intégrer -->
    <section id="developpeurs" class="mk-dark relative overflow-hidden">
        <div class="mk-guides" aria-hidden="true"></div>

        <div class="mk-container relative py-20 lg:py-[120px]">
            <MkHeading class="max-w-[860px]">
                <template #title>Une API simple, des statuts clairs, des webhooks signés.</template>
                Trois appels suffisent pour encaisser, depuis n’importe quel langage capable d’envoyer une requête HTTP.
            </MkHeading>
            <div v-reveal="120" class="mt-8 flex flex-col gap-2 sm:flex-row">
                <MkButton :href="LINKS.docPdf" arrow>Lire la documentation</MkButton>
                <MkButton :to="LINKS.guide" variant="dark-outline">Guide de démarrage</MkButton>
            </div>
        </div>

        <div class="mk-rule"></div>
        <div class="mk-container relative py-20 lg:py-[110px]">
            <MkHeading size="h3" class="max-w-[720px]">
                <template #title>Intégrez LupétoPay à vos systèmes.</template>
                Votre site, votre application ou votre serveur envoient la demande&nbsp;; LupétoPay la transmet à l’opérateur
                et vous renvoie le résultat.
            </MkHeading>
            <div v-reveal class="mt-12 lg:mt-14">
                <IntegrationDiagram />
            </div>
        </div>

        <div class="mk-rule"></div>
        <div class="mk-container relative pt-20 lg:pt-[110px]">
            <MkHeading size="h3" class="max-w-[720px]">
                <template #title>Chaque paiement suivi jusqu’au bout.</template>
                Une référence unique par commande, des statuts définitifs et une expiration claire&nbsp;: votre système sait
                toujours où en est le paiement.
            </MkHeading>
        </div>
        <div class="relative -mt-4 h-[220px] sm:h-[300px] lg:-mt-10 lg:h-[380px]">
            <WaveLines />
        </div>
        <div class="mk-container relative pb-20 lg:pb-[110px]">
            <ul class="grid gap-8 sm:grid-cols-3">
                <li v-for="(stat, index) in STATS" :key="stat.value" v-reveal="index * 90">
                    <p class="mk-gradient-text text-[44px] leading-[1.1] font-[380] tracking-[-0.03em] lg:text-[52px]">{{ stat.value }}</p>
                    <p class="mt-2 text-[15px] text-white">{{ stat.label }}</p>
                </li>
            </ul>
        </div>

        <div class="mk-rule"></div>
        <div class="mk-container relative py-20 lg:py-[110px]">
            <MkHeading size="h3" class="max-w-[720px]">
                <template #title>Choisissez votre façon d’avancer.</template>
                Configurez votre compte sans code, essayez l’API dans la console, puis intégrez-la à votre serveur.
            </MkHeading>
            <div class="mt-12 grid gap-10 md:grid-cols-3 md:gap-4">
                <article v-for="(item, index) in WAYS" :key="item.title" v-reveal="index * 90">
                    <div class="h-[290px] overflow-hidden rounded-[6px] bg-[var(--mk-dark-2)] ring-1 ring-[var(--mk-dark-border)]">
                        <!-- Tableau de bord sans code -->
                        <div v-if="index === 0" class="flex h-full flex-col justify-center gap-3 p-6">
                            <div class="rounded-[6px] bg-white p-4 text-[12px]">
                                <p class="font-[500] text-[var(--mk-ink)]">Nouvelle application</p>
                                <div class="mt-3 grid grid-cols-2 gap-2">
                                    <span class="rounded-[4px] px-2 py-1.5 text-[var(--mk-ink)] ring-1 ring-[var(--mk-border)]">Boutique Mwinda</span>
                                    <span class="flex items-center gap-1.5 rounded-[4px] px-2 py-1.5 text-[var(--mk-ink)] ring-1 ring-[var(--mk-border)]">
                                        <component :is="countryOptions[0].flag" class="h-3.5 w-3.5" /> Congo · XAF
                                    </span>
                                </div>
                            </div>
                            <div class="rounded-[6px] bg-[#241c66] p-4 text-[11.5px] ring-1 ring-white/10">
                                <p class="text-[#a9a3d9]">Clé sandbox générée</p>
                                <p class="mk-mono mt-1.5 text-white">LPSDX-7c1e…a42b</p>
                                <p class="mk-mono mt-1 text-[#8f89c4]">Secret : ••••••••••••••••</p>
                            </div>
                        </div>
                        <!-- Console sandbox -->
                        <div v-else-if="index === 1" class="flex h-full flex-col justify-center gap-3 p-6">
                            <div class="rounded-[6px] bg-[#241c66] p-4 text-[11.5px] ring-1 ring-white/10">
                                <p class="mk-mono text-white"><span class="text-[var(--mk-brand-300)]">POST</span> /payment/collections</p>
                                <p class="mk-mono mt-2 text-[#a9a3d9]">payer.msisdn : <span class="text-[#86efac]">{{ SANDBOX_NUMBERS[0].msisdn }}</span></p>
                                <p class="mk-mono mt-1 text-[#a9a3d9]">amount : <span class="text-[#f9a8d4]">25000</span></p>
                            </div>
                            <div class="flex items-center justify-between rounded-[6px] bg-white px-4 py-3 text-[12px]">
                                <span class="mk-mono text-[var(--mk-ink)]">201 Created</span>
                                <StatusPill status="SUCCESSFUL" />
                            </div>
                        </div>
                        <!-- API -->
                        <CodeEditor v-else class="!rounded-none" />
                    </div>
                    <p class="mt-6 text-[16px] leading-[1.55] text-[var(--mk-dark-text)]"><span class="mk-strong">{{ item.title }}</span> {{ item.text }}</p>
                    <MkLink class="mt-4 text-[16px]" dark v-bind="item.link">{{ item.cta }}</MkLink>
                </article>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import MkHeading from '../ui/MkHeading.vue'
import MkButton from '../ui/MkButton.vue'
import MkLink from '../ui/MkLink.vue'
import StatusPill from '../ui/StatusPill.vue'
import CodeEditor from '../ui/CodeEditor.vue'
import IntegrationDiagram from '../visuals/IntegrationDiagram.vue'
import WaveLines from '../visuals/WaveLines.vue'
import { countryOptions } from '../../../data/merchantApps'
import { SANDBOX_NUMBERS } from '../../../data/apiDocs'
import { vReveal } from '../reveal'
import { LINKS } from '../links'

const STATS = [
    { value: '3 appels', label: 'pour encaisser : token, paiement, statut' },
    { value: '5 statuts', label: 'de PENDING à SUCCESSFUL, FAILED ou EXPIRED' },
    { value: '30 min', label: 'avant l’expiration d’un paiement sans réponse' },
]

const WAYS = [
    { title: 'Configurez sans code.', text: 'Créez vos applications, générez vos clés et déclarez vos adresses IP et votre webhook depuis le tableau de bord.', cta: 'Créer un compte', link: { to: LINKS.register } },
    { title: 'Essayez dans la console.', text: 'La console sandbox envoie de vraies requêtes de test avec vos clés sandbox et affiche la réponse.', cta: 'Ouvrir la console', link: { to: { name: 'sandbox-console' } } },
    { title: 'Intégrez l’API.', text: 'Appelez l’API REST depuis votre serveur, en Node.js, Python, PHP ou tout autre langage.', cta: 'Voir l’intégration', link: { to: { name: 'developpeurs' } } },
]
</script>

<style scoped>
.mk-gradient-text {
    background: linear-gradient(90deg, #fdba74, #f472b6 45%, #a78bfa);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}
</style>
