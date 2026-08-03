<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <template v-if="app">
            <button type="button" @click="router.push({ name: 'app-details', params: { id: app.id } })"
                class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
                <LucidIcon name="ArrowLeft" :size="14"></LucidIcon>
                Retour à l'application
            </button>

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
                    <ButtonOutline @click="openRedirectUrlForm">
                        <LucidIcon name="Plus" :size="14"></LucidIcon>
                        Ajouter une URL
                    </ButtonOutline>
                </template>

                <div v-if="urls.length" class="grid grid-cols-2 gap-3">
                    <div v-for="url in urls" :key="url.id" class="border border-default rounded-xs px-3">
                        <RedirectUrlRow :url="url" />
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
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import RedirectUrlRow from '../../components/common/appDetails/RedirectUrlRow.vue';
import { appRows } from '../../data/merchantApps';
import { redirectUrlsByApp } from '../../data/merchantAppDetails';
import useModalManager from '../../stores/useModalManager.ts';
import RedirectUrlModal from '../../components/common/modals/app marchandes/RedirectUrlModal.vue';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()

const app = computed(() => appRows.find(row => row.id === Number(route.params.id)));

const urls = computed(() => app.value ? redirectUrlsByApp[app.value.id] ?? [] : [])

const counts = computed(() => ({
    succes: urls.value.filter(u => u.type === 'succes').length,
    annulation: urls.value.filter(u => u.type === 'annulation').length,
    echec: urls.value.filter(u => u.type === 'echec').length,
}))

function openRedirectUrlForm() {
    if (!app.value) return
    modal.openFormModal(RedirectUrlModal, { appId: app.value.id })
}
</script>
