<template>
    <div class="pt-[76px]">
        <DocsHeader eyebrow="Documentation · API de paiement v1"
            title="Encaissez des paiements Mobile Money depuis votre serveur."
            tone="Authentification, création de paiement, statuts, webhooks et sandbox.">
            <MkButton :to="{ hash: '#introduction' }" arrow>Commencer</MkButton>
            <MkButton :href="LINKS.docPdf" variant="secondary">
                <Download :size="16" class="mr-2" aria-hidden="true" />Télécharger le PDF
            </MkButton>
            <MkLink :to="LINKS.register" class="px-3 py-2">Obtenir des clés sandbox</MkLink>
        </DocsHeader>

        <DocsBody />
    </div>
</template>

<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import DocsBody from '../../components/docs/DocsBody.vue'
import DocsHeader from '../../components/docs/DocsHeader.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import { LINKS } from '../../components/marketing/links'
</script>
