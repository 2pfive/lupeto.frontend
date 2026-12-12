<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="BookOpen" title="API & Documentation"
            subtitle="Encaissez des paiements Mobile Money depuis votre serveur avec l'API LupétoPay.">
            <a :href="API_DOC_PDF" download
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <Download :size="14" />
                Télécharger le PDF
            </a>
            <button type="button" @click="router.push({ name: 'api-guide' })"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <BookOpenText :size="14" />
                Guide d'intégration
            </button>
            <button type="button" @click="goToKeys"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <KeyRound :size="14" />
                Mes clés API
            </button>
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

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <!-- La liste reste visible pendant le défilement de la fiche -->
            <div class="lg:col-span-3 lg:sticky lg:top-0">
                <DetailPanel title="Endpoints">
                    <EndpointList :endpoints="ENDPOINTS" :selected-id="selectedId" @select="selectedId = $event" />
                </DetailPanel>
            </div>
            <div class="lg:col-span-9 bg-white border border-default rounded-xs p-5 min-w-0">
                <EndpointDetail :key="selected.id" :endpoint="selected" />
            </div>
        </div>

        <ApiReferenceTables />
    </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { BookOpen, BookOpenText, Download, KeyRound } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import ReadonlyCopyField from '../../components/common/forms/ReadonlyCopyField.vue';
import InfoCard from '../../components/docs/InfoCard.vue';
import EndpointList from '../../components/docs/EndpointList.vue';
import EndpointDetail from '../../components/docs/EndpointDetail.vue';
import ApiReferenceTables from '../../components/docs/ApiReferenceTables.vue';
import { API_BASE_URL, API_DOC_PDF, ENDPOINTS } from '../../data/apiDocs';

const router = useRouter()

const selectedId = ref(ENDPOINTS[1].id)
const selected = computed(() => ENDPOINTS.find((endpoint) => endpoint.id === selectedId.value) ?? ENDPOINTS[0])

function goToKeys() {
    router.push({ name: 'app' })
}
</script>
