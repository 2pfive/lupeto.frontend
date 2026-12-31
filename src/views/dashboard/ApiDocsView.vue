<template>
    <DocsPage :icon="BookOpen" title="API & Documentation"
        subtitle="Encaissez des paiements Mobile Money depuis votre serveur avec l'API LupétoPay."
        :only="REFERENCE_SECTIONS">
        <template #actions>
            <a :href="API_DOC_PDF" download
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <Download :size="14" />
                Télécharger le PDF
            </a>
            <RouterLink :to="{ name: 'api-guide' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <BookOpenText :size="14" />
                Guide d'intégration
            </RouterLink>
            <RouterLink :to="{ name: 'app' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <KeyRound :size="14" />
                Mes clés API
            </RouterLink>
        </template>
    </DocsPage>
</template>

<script setup lang="ts">
import { BookOpen, BookOpenText, Download, KeyRound } from 'lucide-vue-next';
import DocsPage from '../../components/docs/DocsPage.vue';
import { API_DOC_PDF } from '../../data/apiDocs';

const REFERENCE_SECTIONS = [
    'api-token', 'api-creer-paiement', 'api-consulter-paiement', 'api-lister-paiements',
    'objet-paiement', 'erreurs', 'sandbox',
]
</script>
