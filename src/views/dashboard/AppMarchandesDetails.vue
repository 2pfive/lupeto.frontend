<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <template v-if="app">
            <button type="button" @click="router.push({ name: 'app' })"
                class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
                <LucidIcon name="ArrowLeft" :size="14"></LucidIcon>
                Retour aux applications
            </button>

            <div class="flex bg-white border border-default p-5 py-3 rounded-xs items-start gap-4 flex-wrap w-full">
                <AppAvatar :nom="app.nom" :icon="app.icon"
                    :gradient="avatarGradients[app.id % avatarGradients.length]" />

                <div class="flex-1 flex justify-between gap-4">
                    <div class="flex flex-col gap-2">
                        <div class="flex items-center gap-4">
                            <span class="font-extrabold text-main">{{ app.nom }}</span>
                            <CodeChip :code="app.code" />
                        </div>

                        <!-- Liste des tags -->
                        <div class="flex gap-2 items-center">
                            <TagComponent :color="environnementTheme[app.environnement].color">
                                <div class="flex gap-1 items-center">
                                    <LucidIcon :name="environnementTheme[app.environnement].icon as any" :size="12">
                                    </LucidIcon>
                                    {{ environnementTheme[app.environnement].label }}
                                </div>
                            </TagComponent>
                            <TagComponent :color="statutTheme[app.statut].color">
                                <div class="flex gap-1 items-center">
                                    <LucidIcon :name="statutTheme[app.statut].icon as any" :size="12"></LucidIcon>
                                    {{ statutTheme[app.statut].label }}
                                </div>
                            </TagComponent>
                            <TagComponent color="primary">
                                <div class="flex gap-1 items-center">
                                    <LucidIcon name="LockKeyhole" :size="12"></LucidIcon>
                                    HTTPS
                                </div>
                            </TagComponent>
                        </div>

                        <!-- Informations -->
                        <div class="flex items-center divide-x divide-[var(--color-border-light)] mt-2">
                            <InfoItem label="Créée par" :value="app.creePar" icon="UserRoundCog" class="pr-4" />
                            <InfoItem label="Créée le" :value="app.creeLe" icon="Calendar" class="px-4" />
                            <InfoItem label="Dernière modification" :value="app.derniereModification" icon="Clock"
                                class="px-4" />
                            <InfoItem label="Environnement" :value="environnementTheme[app.environnement].label"
                                icon="Layers" class="px-4" />
                            <InfoItem label="Pays / Devise" icon="Globe" class="pl-4">
                                <template #value>
                                    <span class="inline-flex items-center gap-1">
                                        <FlagForCongoBrazzavilleIcon width="14" height="14" />
                                        {{ app.pays }} • {{ app.devise }}
                                    </span>
                                </template>
                            </InfoItem>
                        </div>
                    </div>
                    <div>
                        <TableFilterSelect placeholder="Actions" :options="[
                            { label: 'Production', value: 'PRODUCTION' },
                            { label: 'Sandbox', value: 'SANDBOX' },
                        ]"></TableFilterSelect>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-6 gap-2">
                <KpiCard title="Requêtes API" :value="app.requetesApi.toLocaleString('fr-FR')" icon="SquareCheckBig"
                    color="primary">
                    <div class="flex flex-col gap-0.5">
                        <div class="w-full h-3.5">
                            <MiniAreaChart color="#22C55E" :stroke-width="0.5"
                                :data="sparkline(app.requetesApiTrend >= 0)" />
                        </div>
                        <TrendIndicator :direction="app.requetesApiTrend >= 0 ? 'up' : 'down'"
                            :value="`${Math.abs(app.requetesApiTrend)}%`"
                            :tone="app.requetesApiTrend >= 0 ? 'success' : 'error'" />
                    </div>
                </KpiCard>

                <KpiCard title="Transactions" :value="app.transactions.toLocaleString('fr-FR')" icon="ArrowLeftRight"
                    color="blue">
                    <div class="flex flex-col gap-0.5">
                        <div class="w-full h-3.5">
                            <MiniAreaChart color="#22C55E" :stroke-width="0.5"
                                :data="sparkline(app.transactionsTrend >= 0)" />
                        </div>
                        <TrendIndicator :direction="app.transactionsTrend >= 0 ? 'up' : 'down'"
                            :value="`${Math.abs(app.transactionsTrend)}%`"
                            :tone="app.transactionsTrend >= 0 ? 'success' : 'error'" />
                    </div>
                </KpiCard>

                <KpiCard title="Clés API actives" :value="`${app.clesApi}`" icon="KeyRound" color="success" />

                <KpiCard title="Webhooks"
                    :value="`${app.webhooksActifs} ${app.webhooksActifs > 1 ? 'Actifs' : 'Actif'}`" icon="Webhook"
                    color="violet" />

                <KpiCard title="Temps moyen" :value="`${app.tempsMoyenMs} ms`" icon="Timer" color="warning">
                    <TrendIndicator :direction="app.tempsMoyenTrend <= 0 ? 'down' : 'up'"
                        :value="`${Math.abs(app.tempsMoyenTrend)}%`"
                        :tone="app.tempsMoyenTrend <= 0 ? 'success' : 'error'" />
                </KpiCard>

                <KpiCard title="Disponibilité" :value="`${app.disponibilite.toFixed(2)}%`" icon="ShieldCheck"
                    color="success">
                    <TrendIndicator :direction="app.disponibiliteTrend >= 0 ? 'up' : 'down'"
                        :value="`${Math.abs(app.disponibiliteTrend)}%`"
                        :tone="app.disponibiliteTrend >= 0 ? 'success' : 'error'" />
                </KpiCard>
            </div>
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
import TagComponent from '../../components/common/tags/TagComponent.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import InfoItem from '../../components/common/info/InfoItem.vue';
import AppAvatar from '../../components/common/avatar/AppAvatar.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import TrendIndicator from '../../components/common/kpi/TrendIndicator.vue';
import MiniAreaChart from '../../components/common/charts/MiniAreaChart.vue';
import FlagForCongoBrazzavilleIcon from '@iconify-vue/emojione/flag-for-congo-brazzaville';
import { appRows, avatarGradients, statutTheme, environnementTheme } from '../../data/merchantApps';

const route = useRoute();
const router = useRouter();

const app = computed(() => appRows.find(row => row.id === Number(route.params.id)));

function sparkline(rising: boolean) {
    return rising ? [2, 3, 3, 4, 10, 2, 5, 3, 6, 7] : [7, 6, 2, 5, 10, 4, 1, 3, 2, 8,2]
}
</script>
