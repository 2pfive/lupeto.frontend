<template>
    <!-- Page de documentation du dashboard : mêmes en-tête et cartes que les autres pages,
         contenu dans le style de la documentation publique -->
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="icon" :title="title" :subtitle="subtitle">
            <slot name="actions" />
        </PageHeader>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <InfoCard icon="Globe" label="URL de base">
                <ReadonlyCopyField :value="API_BASE_URL" />
            </InfoCard>
            <InfoCard icon="KeyRound" label="Authentification">
                <span class="text-[11px] text-muted leading-relaxed">
                    Échangez votre clé et votre secret contre un token de 15 minutes, puis envoyez-le en
                    <code class="font-mono text-primary">Authorization: Bearer</code>.
                </span>
            </InfoCard>
            <InfoCard icon="FlaskConical" label="Environnements">
                <span class="text-[11px] text-muted leading-relaxed">
                    <code class="font-mono text-primary">LPSDX-…</code> : sandbox, paiements simulés.
                    <code class="font-mono text-primary">LPPRD-…</code> : production, KYC validé requis.
                </span>
            </InfoCard>
        </div>

        <!-- pas d'overflow ici : le sommaire doit rester collé pendant le défilement -->
        <div class="mk-scope docs-content shrink-0 bg-white border border-default rounded-xs">
            <DocsBody :only="only" />
        </div>
    </main>
</template>

<script setup lang="ts">
import type { Component } from 'vue';
import PageHeader from '../common/layout/PageHeader.vue';
import ReadonlyCopyField from '../common/forms/ReadonlyCopyField.vue';
import DocsBody from './DocsBody.vue';
import InfoCard from './InfoCard.vue';
import { API_BASE_URL } from '../../data/apiDocs';
import '../../styles/marketing.css';

defineProps<{
    icon: Component
    title: string
    subtitle: string
    /** Sections à afficher ; toutes si absent. */
    only?: string[]
}>()
</script>

<style scoped>
.docs-content {
    color: var(--mk-text);
    line-height: 1.5;
    --docs-scroll-margin: 16px;
    --docs-aside-height: calc(100vh - 120px);
}

/* densité du dashboard : le contenu est réduit d'un bloc, sans dupliquer les composants */
.docs-content :deep(.mk-docs-body) {
    zoom: 0.85;
    max-width: none;
    padding-block: 24px;
    padding-inline: 24px;
}

/* la carte encadre déjà le début : pas de filet au-dessus de la première section */
.docs-content :deep(#introduction),
.docs-content :deep(#api-token) {
    border-top: 0;
    padding-top: 0;
}
</style>
