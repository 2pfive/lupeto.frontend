<template>
    <DocsPage :icon="BookOpenText" title="Guide d'intégration" subtitle="API de paiement LupétoPay — version 1">
        <template #actions>
            <a :href="API_DOC_PDF" download
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <Download :size="14" />
                Télécharger le PDF
            </a>
            <RouterLink :to="{ name: 'api-docs' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <BookOpen :size="14" />
                Référence de l'API
            </RouterLink>
        </template>
    </DocsPage>
</template>

<script setup lang="ts">
import { BookOpen, BookOpenText, Download } from 'lucide-vue-next';
import DocsPage from '../../components/docs/DocsPage.vue';
import { API_DOC_PDF } from '../../data/apiDocs';
</script>
