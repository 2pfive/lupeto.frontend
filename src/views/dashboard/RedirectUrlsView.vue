<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <div v-if="loading && !app" class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement de l'application…</span>
        </div>

        <template v-else-if="app">
            <button type="button" @click="router.push({ name: 'app-details', params: { id: app.id } })"
                class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
                <LucidIcon name="ArrowLeft" :size="14"></LucidIcon>
                Retour à l'application
            </button>

            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <div class="flex items-center justify-between flex-wrap gap-4">
                <div class="flex items-center gap-3">
                    <div class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)] shrink-0">
                        <LucidIcon name="Link"></LucidIcon>
                    </div>
                    <div class="flex flex-col gap-1">
                        <h4 class="text-[1rem] font-extrabold text-main">URLs de redirection</h4>
                        <span class="text-light text-xs font-semibold">Consultez et gérez les URLs de redirection de
                            cette application marchande.</span>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <span class="font-extrabold text-main">{{ app.nom }}</span>
                    <CodeChip :code="app.code" />
                </div>
            </div>

            <div class="grid grid-cols-4 gap-2">
                <KpiCard title="Total URLs" :value="`${urls.length}`" icon="Link" color="primary" />
                <KpiCard title="Succès" :value="`${counts.succes}`" icon="CircleCheck" color="success" />
                <KpiCard title="Annulation" :value="`${counts.annulation}`" icon="Undo2" color="violet" />
                <KpiCard title="Échec" :value="`${counts.echec}`" icon="CircleX" color="warning" />
            </div>

            <DetailPanel title="Toutes les URLs de redirection">
                <template #action>
                    <ButtonOutline v-can="'app:update'" @click="openRedirectUrlForm">
                        <LucidIcon name="Plus" :size="14"></LucidIcon>
                        Ajouter une URL
                    </ButtonOutline>
                </template>

                <div v-if="urls.length" class="grid grid-cols-2 gap-3">
                    <div v-for="url in urls" :key="url.id" class="border border-default rounded-xs px-3">
                        <RedirectUrlRow :url="url" @remove="removeRedirectUrl(url.id)" />
                    </div>
                </div>
                <span v-else class="text-light font-semibold text-center py-6">Aucune URL de redirection configurée
                    pour cette application</span>
            </DetailPanel>
        </template>

        <template v-else>
            <div class="flex flex-col items-center justify-center gap-3 py-24 text-center">
                <span class="text-main font-bold">Application introuvable</span>
                <span class="text-light text-xs">L'identifiant « {{ route.params.id }} » ne correspond à aucune
                    application.</span>
                <ButtonOutline @click="router.push({ name: 'app' })">Retour aux applications</ButtonOutline>
            </div>
        </template>
    </main>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import RedirectUrlRow from '../../components/common/appDetails/RedirectUrlRow.vue';
import { useAppDetail } from '../../composables/useAppDetail';
import { MerchantAppService } from '../../services/merchant-app';
import useModalManager from '../../stores/useModalManager.ts';
import RedirectUrlModal from '../../components/common/modals/app marchandes/RedirectUrlModal.vue';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()

const { app, redirectUrls: urls, loading, error, reload } = useAppDetail()

/**
 * Le backend n'expose que le remplacement complet de la liste
 * (PUT /:id/redirect-urls) : on renvoie donc toutes les URLs sauf celle-ci.
 */
async function removeRedirectUrl(urlId: number | string) {
    if (!app.value) return
    try {
        const remaining = urls.value
            .filter(entry => entry.id !== urlId)
            .map(entry => ({ url: entry.url, type: entry.type }))

        await MerchantAppService.updateRedirectUrls(String(app.value.id), remaining)
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec du retrait de l'URL de redirection"
    }
}

const counts = computed(() => ({
    succes: urls.value.filter(u => u.type === 'succes').length,
    annulation: urls.value.filter(u => u.type === 'annulation').length,
    echec: urls.value.filter(u => u.type === 'echec').length,
}))

function openRedirectUrlForm() {
    if (!app.value) return
    modal.openFormModal(RedirectUrlModal, {
        appId: String(app.value.id),
        currentUrls: urls.value,
    })
}
</script>
