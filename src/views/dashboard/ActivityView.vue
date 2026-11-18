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
                        <LucidIcon name="Clock"></LucidIcon>
                    </div>
                    <div class="flex flex-col gap-1">
                        <h4 class="text-[1rem] font-extrabold text-main">Activité</h4>
                        <span class="text-light text-xs font-semibold">Consultez la timeline et le journal
                            d'activité de cette application marchande.</span>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <span class="font-extrabold text-main">{{ app.nom }}</span>
                    <CodeChip :code="app.code" />
                </div>
            </div>

            <div class="inline-flex items-center gap-1 bg-white border border-default p-1 rounded-sm w-fit ">
                <button type="button" @click="activeTab = 'timeline'"
                    class="px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer transition-colors"
                    :class="activeTab === 'timeline' ? 'bg-primary text-white shadow-popup' : 'text-muted hover:text-main'">
                    Timeline d'activité
                </button>
                <button type="button" @click="activeTab = 'journal'"
                    class="px-3 py-1.5 rounded-xs text-xs font-semibold cursor-pointer transition-colors"
                    :class="activeTab === 'journal' ? 'bg-primary text-white shadow-popup' : 'text-muted hover:text-main'">
                    Journal d'activité
                </button>
            </div>

            <DetailPanel v-if="activeTab === 'timeline'" title="Timeline d'activité">
                <ActivityTimeline :entries="activity" :app-id="app.id" />
                <span v-if="!activity.length" class="text-light font-semibold text-center py-6">Aucune activité
                    enregistrée pour cette application</span>
            </DetailPanel>

            <DataTableComponent v-else title="Journal d'activité" search-placeholder="Rechercher dans le journal..."
                :columns="columns" :rows="journal" row-key="id" :page-size="10" rows-clickable
                empty-text="Aucune activité enregistrée pour cette application" @row-click="handleRowClick">
                <template #dateHeure="{ value }">
                    <span class="text-main font-semibold whitespace-nowrap">{{ value }}</span>
                </template>
                <template #utilisateur="{ value }">
                    <span class="text-muted font-semibold">{{ value }}</span>
                </template>
                <template #type="{ value }">
                    <span class="text-muted font-semibold">{{ value }}</span>
                </template>
                <template #ip="{ value }">
                    <span class="text-muted font-semibold">{{ value }}</span>
                </template>
            </DataTableComponent>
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
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import ActivityTimeline from '../../components/common/appDetails/ActivityTimeline.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';
import { activityTargetRoute } from '../../data/merchantAppDetails';
import { useAppDetail } from '../../composables/useAppDetail';

const route = useRoute();
const router = useRouter();

const { app, activity, journal, loading, error } = useAppDetail()

const activeTab = ref<'timeline' | 'journal'>(route.query.tab === 'journal' ? 'journal' : 'timeline')

const columns: TableColumn[] = [
    { key: 'dateHeure', label: 'Date & heure' },
    { key: 'utilisateur', label: 'Utilisateur' },
    { key: 'action', label: 'Action' },
    { key: 'type', label: 'Type' },
    { key: 'ip', label: 'IP adresse' },
]

function handleRowClick(row: Record<string, any>) {
    if (!app.value) return
    const target = activityTargetRoute(row.action)
    if (target) router.push({ name: target.name, params: { id: app.value.id } })
}
</script>
