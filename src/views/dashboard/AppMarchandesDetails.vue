<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <div v-if="loading && !app" class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement de l'application…</span>
        </div>

        <template v-else-if="app">
            <button type="button" @click="router.push({ name: 'app' })"
                class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
                <LucidIcon name="ArrowLeft" :size="14"></LucidIcon>
                Retour aux applications
            </button>

            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <div class="flex bg-white border border-default p-5 py-3 rounded-xs items-start gap-4 flex-wrap w-full">
                <AppAvatar :nom="app.nom" :icon="app.icon"
                    :gradient="avatarGradients[(app.avatarIndex ?? 0) % avatarGradients.length]" />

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
                            <InfoItem label="Région / Devise" icon="Globe" class="pl-4">
                                <template #value>
                                    <span class="inline-flex items-center gap-1">
                                        <component :is="countryFlag(app.paysCode)" v-if="countryFlag(app.paysCode)" width="14" height="14" />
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

            <!-- Section des kpiCards -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                <KpiCard :title="`Transactions (${statsDays} j)`" :value="(stats?.current.total ?? 0).toLocaleString('fr-FR')"
                    icon="ArrowLeftRight" color="blue">
                    <div class="flex flex-col gap-0.5">
                        <div class="w-full h-3.5">
                            <MiniAreaChart color="#22C55E" :stroke-width="0.5" :data="transactionsSeries" />
                        </div>
                        <TrendIndicator v-if="transactionsTrend" :direction="transactionsTrend.direction"
                            :value="transactionsTrend.label" :tone="transactionsTrend.tone" />
                        <span v-else class="text-[11px] text-light">{{ stats ? 'Pas de période de comparaison' : '—' }}</span>
                    </div>
                </KpiCard>

                <KpiCard title="Taux de réussite" :value="stats?.current.success_rate != null ? `${stats.current.success_rate}%` : '—'"
                    icon="SquareCheckBig" color="primary">
                    <TrendIndicator v-if="successTrend" :direction="successTrend.direction" :value="successTrend.label"
                        :tone="successTrend.tone" />
                    <span v-else class="text-[11px] text-light">{{ stats?.current.success_rate != null ? 'sur les paiements terminés' : 'Aucun paiement terminé' }}</span>
                </KpiCard>

                <KpiCard title="Clés API actives" :value="`${app.clesApi}`" icon="KeyRound" color="success" />

                <KpiCard title="Webhooks"
                    :value="`${webhookCount} ${webhookCount > 1 ? 'Actifs' : 'Actif'}`" icon="Webhook"
                    color="violet" />

                <KpiCard title="Délai de confirmation" :value="formatDelay(stats?.current.avg_seconds ?? null)" icon="Timer"
                    color="warning">
                    <TrendIndicator v-if="delayTrend" :direction="delayTrend.direction" :value="delayTrend.label"
                        :tone="delayTrend.tone" />
                    <span v-else class="text-[11px] text-light">{{ stats?.current.avg_seconds != null ? 'moyenne des paiements réussis' : 'Aucun paiement réussi' }}</span>
                </KpiCard>

                <KpiCard :title="`Encaissé (${statsDays} j)`" :value="`${(stats?.current.amount ?? 0).toLocaleString('fr-FR')} ${app.devise}`"
                    icon="ShieldCheck" color="success">
                    <TrendIndicator v-if="amountTrend" :direction="amountTrend.direction" :value="amountTrend.label"
                        :tone="amountTrend.tone" />
                    <span v-else class="text-[11px] text-light">{{ stats ? 'Pas de période de comparaison' : '—' }}</span>
                </KpiCard>
            </div>
            <!-- Fin de la Section des kpiCards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <DetailPanel title="Configuration">
                    <ConfigRow label="Environnement">
                        <span class="flex items-center gap-1">
                            <span class="text-main">{{ environnementTheme[app.environnement].label }}</span>
                            <LucidIcon name="BadgeCheck" :size="14" class="text-success" />
                        </span>
                    </ConfigRow>
                    <ConfigRow label="Statut">
                        <span class="flex items-center gap-1" :class="`text-${statutTheme[app.statut].color}`">
                            <span class="text-main">{{ statutTheme[app.statut].label }}</span>
                            <LucidIcon :name="statutTheme[app.statut].icon as any" :size="14" />
                        </span>
                    </ConfigRow>
                    <ConfigRow label="Description" :value="app.description" />
                    <ConfigRow label="Callback URL">
                        <a v-if="app.callbackUrl" :href="app.callbackUrl" target="_blank" rel="noopener"
                            class="text-primary hover:underline truncate">{{ app.callbackUrl }}</a>
                        <span v-else class="text-light">Non définie</span>
                    </ConfigRow>
                    <ConfigRow label="Webhook URL">
                        <a v-if="webhookUrl" :href="webhookUrl" target="_blank" rel="noopener"
                            class="text-primary hover:underline truncate">{{ webhookUrl }}</a>
                        <span v-else class="text-light">Non définie</span>
                    </ConfigRow>
                    <ConfigRow v-if="webhookUrl" label="Secret de signature">
                        <span class="inline-flex items-center gap-1.5">
                            <code class="font-mono text-[11px]">{{ webhookSecret ? webhookSecret : 'whsec_••••••••••••' }}</code>
                            <button v-if="!webhookSecret" v-can="'app:update'" type="button" class="text-primary hover:underline"
                                :disabled="secretBusy" @click="revealSecret">Afficher</button>
                            <template v-else>
                                <button type="button" class="text-primary hover:underline" @click="copySecret">
                                    {{ secretCopied ? 'Copié' : 'Copier' }}
                                </button>
                                <button type="button" class="text-light hover:underline" @click="webhookSecret = ''">Masquer</button>
                            </template>
                            <button v-can="'app:update'" type="button" class="text-error hover:underline" :disabled="secretBusy"
                                @click="askRegenerateSecret">Régénérer</button>
                        </span>
                    </ConfigRow>
                    <ConfigRow label="Timeout" :value="`${app.timeoutSeconds} secondes`" />
                    <ConfigRow label="Région" :value="app.pays" />
                    <ConfigRow label="Devise" :value="app.devise" />
                    <ConfigRow label="Code application" :value="app.code" />
                    <ConfigRow label="Créée le" :value="app.creeLe" />
                </DetailPanel>

                <DetailPanel title="Clés API">
                    <template #action>
                        <ButtonOutline v-can="'api_key:create'" @click="openApiKeyForm">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            Créer une clé
                        </ButtonOutline>
                    </template>

                    <div v-if="previewApiKeys.length" class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <ApiKeyCard v-for="key in previewApiKeys" :key="key.id" :api-key="key" @revoke="revokeKey" />
                    </div>
                    <span v-else class="text-light font-semibold text-center py-3">Aucune clé API créée</span>

                    <template #footer>
                        <button type="button" @click="router.push({ name: 'api-keys', params: { id: app.id } })"
                            class="text-primary text-xs font-semibold cursor-pointer hover:underline">voir
                            toutes les clés</button>
                    </template>
                </DetailPanel>

                <DetailPanel title="URLs de redirection">
                    <template #action>
                        <ButtonOutline v-can="'app:update'" @click="openRedirectUrlForm">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            Ajouter une URL
                        </ButtonOutline>
                    </template>

                    <div class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <RedirectUrlRow v-for="url in redirectUrls" :key="url.id" :url="url"
                            @remove="removeRedirectUrl(url.id)" />
                    </div>

                    <template #footer>
                        <button type="button" @click="router.push({ name: 'redirect-urls', params: { id: app.id } })"
                            class="text-primary font-semibold cursor-pointer hover:underline">Voir
                            toutes les URLs</button>
                    </template>
                </DetailPanel>

                <DetailPanel title="IP autorisées (Whitelist)">
                    <template #action>
                        <ButtonOutline v-can="'app:update'" :disabled="whitelistFull" @click="openWhitelistIpForm"
                            :title="whitelistFull ? `Limite de ${limits?.max_whitelist_ips} adresse(s) atteinte` : undefined">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            <span class="text-xs">Ajouter une IP</span>
                        </ButtonOutline>
                    </template>

                    <span v-if="!whitelistIps.length" class="text-light font-semibold text-center py-3">Aucune IP
                        autorisée</span>
                    <div v-else class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <WhitelistIpRow v-for="ip in whitelistIps" :key="ip.id" :ip="ip"
                            @edit="openWhitelistIpForm(ip)" @remove="removeIp(ip.id)" />
                    </div>

                    <template #footer>
                        <button type="button" @click="router.push({ name: 'whitelist-ips', params: { id: app.id } })"
                            class="text-primary font-semibold cursor-pointer hover:underline">Voir
                            toutes les IPs</button>
                    </template>
                </DetailPanel>

                <DetailPanel title="Sécurité">
                    <template #action>
                        <div class="w-11 h-11 rounded-full bg-gradient-kpi flex items-center justify-center shrink-0">
                            <LucidIcon name="ShieldCheck" :size="20" class="text-white" />
                        </div>
                    </template>

                    <ConfigRow label="HTTPS" value="Activé" />
                    <ConfigRow label="Whitelist IP" :value="whitelistIps.length ? 'Activé' : 'Désactivé'" />
                    <ConfigRow label="Webhook" :value="webhookCount > 0 ? 'Configuré' : 'Non configuré'" />
                    <ConfigRow label="Environnement">
                        <span class="flex items-center gap-1">
                            <span class="text-main">{{ environnementTheme[app.environnement].label }}</span>
                            <LucidIcon name="BadgeCheck" :size="14" class="text-success" />
                        </span>
                    </ConfigRow>
                    <ConfigRow label="Statut">
                        <span class="flex items-center gap-1" :class="`text-${statutTheme[app.statut].color}`">
                            <span class="text-main">{{ statutTheme[app.statut].label }}</span>
                            <LucidIcon :name="statutTheme[app.statut].icon as any" :size="14" />
                        </span>
                    </ConfigRow>
                    <ConfigRow label="Dernière connexion API" :value="apiKeys[0]?.derniereUtilisation ?? '—'" />
                </DetailPanel>

                <DetailPanel title="Actions rapides">
                    <div class="flex flex-col gap-2">
                        <SoftActionButton v-can="'app:update'" icon="SquarePen" tone="primary" :disabled="isDisabled || acting"
                            @click="openEditForm">Modifier l'application</SoftActionButton>
                        <SoftActionButton v-can="'api_key:create'" icon="KeyRound" tone="primary" :disabled="isDisabled || acting"
                            @click="openApiKeyForm">Générer une clé API</SoftActionButton>
                        <SoftActionButton v-can="'app:update'" icon="Webhook" tone="primary" :disabled="isDisabled || acting"
                            @click="openWebhookForm">Configurer le webhook</SoftActionButton>
                        <SoftActionButton v-can="'app:update'" v-if="app.statut === 'suspended'" icon="Play" tone="success"
                            :disabled="acting" @click="askActivate">Réactiver l'application</SoftActionButton>
                        <SoftActionButton v-can="'app:update'" v-else icon="PauseCircle" tone="warning" :disabled="isDisabled || acting"
                            @click="askSuspend">Suspendre l'application</SoftActionButton>
                        <SoftActionButton v-can="'app:delete'" icon="Power" tone="error"
                            :disabled="isDisabled || acting || app.environnement === 'PRODUCTION'"
                            @click="askDisable">Désactiver l'application</SoftActionButton>
                    </div>

                    <!-- Checklist de mise en production : chaque prérequis manquant a son raccourci -->
                    <div v-if="app.environnement === 'SANDBOX' && !isDisabled && configStatus"
                        class="flex flex-col gap-0.5 border border-default rounded-xs px-2.5 py-1.5">
                        <span class="text-[11px] font-bold text-main py-0.5">Prérequis pour la production</span>
                        <div v-for="item in productionChecklist" :key="item.label"
                            class="flex items-center justify-between gap-2 py-1 border-t border-[var(--color-border-light)]">
                            <span class="flex items-center gap-1.5 text-[11px] min-w-0">
                                <LucidIcon :name="item.ok ? 'CircleCheck' : 'CircleX'" :size="12"
                                    :class="item.ok ? 'text-success' : 'text-error'" />
                                <span :class="item.ok ? 'text-muted' : 'text-main font-semibold'">{{ item.label }}</span>
                                <span class="sr-only">{{ item.ok ? 'validé' : 'manquant' }}</span>
                            </span>
                            <button v-if="!item.ok" type="button" @click="item.fix()"
                                class="shrink-0 text-[10px] font-semibold text-primary hover:underline cursor-pointer">{{ item.fixLabel }}</button>
                        </div>
                        <div class="flex items-center justify-between gap-2 py-1 border-t border-[var(--color-border-light)]">
                            <span class="flex items-center gap-1.5 text-[11px] text-muted">
                                <LucidIcon name="BadgeCheck" :size="12" class="text-light" />
                                Dossier KYC validé (vérifié au moment de la bascule)
                            </span>
                            <button type="button" @click="router.push({ name: 'profile' })"
                                class="shrink-0 text-[10px] font-semibold text-primary hover:underline cursor-pointer">Voir mon KYC</button>
                        </div>
                    </div>

                    <SoftActionButton v-can="'environment:production_access'" v-if="app.environnement === 'SANDBOX'" icon="Rocket" tone="primary"
                        class="w-full" :disabled="isDisabled || acting || !configStatus?.ready || !withinLimits"
                        @click="askSwitchProduction">Passer en Production</SoftActionButton>
                    <SoftActionButton v-can="'environment:production_access'" v-else icon="FlaskConical" tone="warning" class="w-full"
                        :disabled="isDisabled || acting" @click="askSwitchSandbox">Repasser en Sandbox
                    </SoftActionButton>

                    <SoftActionButton v-can="'app:delete'" icon="Trash2" tone="error" class="w-full" :disabled="isDisabled || acting"
                        @click="askDelete">Supprimer l'application</SoftActionButton>
                </DetailPanel>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4">
                <DetailPanel title="Timeline d'activité">
                    <ActivityTimeline :entries="recentActivity" :app-id="app.id" />

                    <template #footer>
                        <button type="button" @click="router.push({ name: 'activity', params: { id: app.id } })"
                            class="text-primary font-semibold cursor-pointer hover:underline">Voir
                            toute l'activité</button>
                    </template>
                </DetailPanel>

                <!-- Journal d'activité -->
                <DetailPanel title="Journal d'activité">
                    <template #action>
                        <div class="flex items-center gap-2">
                            <button type="button"
                                class="flex items-center gap-1.5 text-xs font-semibold text-muted border border-default rounded-xs px-2.5 py-1.5 bg-white cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                                <LucidIcon name="Calendar" :size="12" />
                                7 derniers jours
                            </button>
                            <button type="button"
                                class="flex items-center gap-1.5 text-xs font-semibold text-muted border border-default rounded-xs px-2.5 py-1.5 bg-white cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                                <LucidIcon name="Filter" :size="12" />
                                Filtrer
                            </button>
                        </div>
                    </template>

                    <span v-if="!recentJournal.length" class="text-light font-semibold text-center py-3">Aucune
                        activité</span>
                    <div v-else class="overflow-x-auto -mx-1">
                        <table class="w-full text-xs">
                            <thead>
                                <tr class="bg-[var(--color-background)] border-y text-[10px] border-default">
                                    <th class="text-left font-bold text-light px-2 py-2 whitespace-nowrap">DATE &
                                        HEURE</th>
                                    <th class="text-left font-bold text-light px-2 py-2 whitespace-nowrap">
                                        UTILISATEUR</th>
                                    <th class="text-left font-bold text-light px-2 py-2 whitespace-nowrap">ACTION</th>
                                    <th class="text-left font-bold text-light px-2 py-2 whitespace-nowrap">TYPE</th>
                                    <th class="text-left font-bold text-light px-2 py-2 whitespace-nowrap">IP
                                        ADRESSE</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-[var(--color-border-light)]">
                                <tr v-for="entry in recentJournal" :key="entry.id">
                                    <td class="px-2 py-2 text-main font-semibold whitespace-nowrap">{{ entry.dateHeure
                                        }}</td>
                                    <td class="px-2 py-2 text-muted font-semibold whitespace-nowrap">{{
                                        entry.utilisateur }}</td>
                                    <td class="px-2 py-2 text-main font-semibold whitespace-nowrap">{{ entry.action }}
                                    </td>
                                    <td class="px-2 py-2 text-muted font-semibold whitespace-nowrap">{{ entry.type }}
                                    </td>
                                    <td class="px-2 py-2 text-muted font-semibold whitespace-nowrap">{{ entry.ip }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <template #footer>
                        <button type="button"
                            @click="router.push({ name: 'activity', params: { id: app.id }, query: { tab: 'journal' } })"
                            class="text-primary font-semibold cursor-pointer hover:underline">Voir tous les
                            logs</button>
                    </template>
                </DetailPanel>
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

        <ConfirmModal v-if="confirmRequest" :title="confirmRequest.title" :message="confirmRequest.message"
            :confirm-label="confirmRequest.confirmLabel" :danger="confirmRequest.danger" :loading="acting"
            :error="confirmError" @confirm="runConfirm" @cancel="dismissConfirm" />
    </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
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
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import ConfigRow from '../../components/common/appDetails/ConfigRow.vue';
import ApiKeyCard from '../../components/common/appDetails/ApiKeyCard.vue';
import RedirectUrlRow from '../../components/common/appDetails/RedirectUrlRow.vue';
import WhitelistIpRow from '../../components/common/appDetails/WhitelistIpRow.vue';
import ActivityTimeline from '../../components/common/appDetails/ActivityTimeline.vue';
import SoftActionButton from '../../components/common/appDetails/SoftActionButton.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import { countryFlag } from '../../data/merchantApps';
import { avatarGradients, statutTheme, environnementTheme } from '../../data/merchantApps';
import useModalManager from '../../stores/useModalManager.ts';
import ApiKeyModal from '../../components/common/modals/app marchandes/ApiKeyModal.vue';
import useAuthStore from '../../stores/auth';
import AppDeleteModal from '../../components/common/modals/app marchandes/AppDeleteModal.vue';
import AppEditModal from '../../components/common/modals/app marchandes/AppEditModal.vue';
import ConfirmModal from '../../components/common/modals/ConfirmModal.vue';
import RedirectUrlModal from '../../components/common/modals/app marchandes/RedirectUrlModal.vue';
import WebhookModal from '../../components/common/modals/app marchandes/WebhookModal.vue';
import WhitelistIpModal from '../../components/common/modals/app marchandes/WhitelistIpModal.vue';
import { useAppStore } from '../../stores/app-merchant.ts';
import { MerchantAppService } from '../../services/merchant-app';
import { ApiKeyService } from '../../services/api-keys';
import { PaymentDashboardService, type ApplicationStats } from '../../services/payment';
import { useAppDetail } from '../../composables/useAppDetail';
import type { ConfigurationStatusDTO } from '../../services/merchant-app';
import { isRangeAllowed, rangeRule, useWorkspaceLimits } from '../../composables/useWorkspaceLimits';
import type { WhitelistIp } from '../../data/merchantAppDetails';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()
const appStore = useAppStore()
const authStore = useAuthStore()

const {
    app, detail, loading, error,
    apiKeys, redirectUrls, whitelistIps, activity, journal,
    reload,
} = useAppDetail()

const { limits, productionUsed, productionFull, reloadLimits } = useWorkspaceLimits()
const whitelistFull = computed(() => app.value?.environnement === 'PRODUCTION' && !!limits.value
    && whitelistIps.value.length >= limits.value.max_whitelist_ips)

// L'aperçu ne montre que les 2 clés les plus récentes ; la liste complète
// reste accessible via « voir toutes les clés ».
const PREVIEW_API_KEYS = 2

// Timeline et journal : seuls les événements les plus récents (déjà triés du plus récent au plus ancien) ;
// l'historique complet est sur la page « Voir toute l'activité ».
const PREVIEW_TIMELINE = 6
const PREVIEW_JOURNAL = 8
const recentActivity = computed(() => activity.value.slice(0, PREVIEW_TIMELINE))
const recentJournal = computed(() => journal.value.slice(0, PREVIEW_JOURNAL))
const previewApiKeys = computed(() => apiKeys.value.slice(0, PREVIEW_API_KEYS))

function openApiKeyForm() {
    if (!app.value) return
    modal.openFormModal(ApiKeyModal, {
        appId: String(app.value.id),
        appName: app.value.nom,
        appCode: app.value.code,
        appEnvironment: app.value.environnement,
    })
}

function openWebhookForm() {
    if (!app.value) return
    webhookSecret.value = ''
    modal.openFormModal(WebhookModal, {
        appId: String(app.value.id),
        currentUrl: webhookUrl.value,
        environment: app.value.environnement,
    })
}

function openRedirectUrlForm() {
    if (!app.value) return
    modal.openFormModal(RedirectUrlModal, { appId: String(app.value.id), currentUrls: redirectUrls.value })
}

function openWhitelistIpForm(entry?: WhitelistIp) {
    if (!app.value) return
    modal.openFormModal(WhitelistIpModal, {
        appId: String(app.value.id),
        ...(entry ? { entry } : {}),
        ...(limits.value && app.value.environnement === 'PRODUCTION' ? { minCidrPrefix: limits.value.min_cidr_prefix } : {}),
    })
}

async function revokeKey(keyId: number | string) {
    if (!app.value) return
    try {
        await ApiKeyService.revoke(String(keyId))
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec de la révocation de la clé API"
    }
}

/**
 * Le backend n'expose que le remplacement complet de la liste
 * (PUT /:id/redirect-urls) : on renvoie donc toutes les URLs sauf celle-ci.
 */
async function removeRedirectUrl(urlId: number | string) {
    if (!app.value) return
    try {
        const remaining = redirectUrls.value
            .filter(entry => entry.id !== urlId)
            .map(entry => ({ url: entry.url, type: entry.type }))

        await MerchantAppService.updateRedirectUrls(String(app.value.id), remaining)
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec du retrait de l'URL de redirection"
    }
}

async function removeIp(ipId: number | string) {
    if (!app.value) return
    try {
        await MerchantAppService.removeWhitelistIp(String(app.value.id), ipId)
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec du retrait de l'adresse IP"
    }
}

function openEditForm() {
    if (!app.value) return
    modal.openFormModal(AppEditModal, { app: app.value })
}

// ---------------------------------------------------------------------
// Etat de configuration : prerequis techniques du passage en production
// ---------------------------------------------------------------------

const configStatus = ref<ConfigurationStatusDTO | null>(null)

async function loadConfigStatus() {
    if (!app.value) return
    try {
        const response: any = await MerchantAppService.getConfigurationStatus(String(app.value.id))
        configStatus.value = (response?.data ?? response) as ConfigurationStatusDTO
    } catch {
        // Information d'appoint : son echec ne doit pas polluer la page.
        configStatus.value = null
    }
}

watch(() => app.value?.id, loadConfigStatus, { immediate: true })
// `detail` est remplacé par un nouvel objet à chaque reload() : on surveille sa référence
// plutôt que `updated_at`, qui ne change pas pour des relations séparées (ex. whitelist IP).
watch(() => detail.value, () => {
    loadConfigStatus()
    reloadLimits()
})

// ---------------------------------------------------------------------
// Actions de cycle de vie, toutes derriere une confirmation
// ---------------------------------------------------------------------

interface ConfirmRequest {
    title: string
    message: string
    confirmLabel: string
    danger: boolean
    run: () => Promise<void>
}

const confirmRequest = ref<ConfirmRequest | null>(null)
const confirmError = ref('')
const acting = ref(false)

const isDisabled = computed(() => app.value?.statut === 'disabled')

const productionChecklist = computed(() => {
    const missing = configStatus.value?.errors ?? []
    const has = (text: string) => !missing.some((e) => e.toLowerCase().includes(text))
    const appId = () => String(app.value!.id)
    // Webhook, callback et redirections sont optionnels : ils ne figurent pas dans les prérequis.
    const openWhitelist = () => router.push({ name: 'whitelist-ips', params: { id: appId() } })
    return [
        { label: 'Au moins une IP autorisée (whitelist)', ok: has('whitelist'), fixLabel: 'Ajouter', fix: openWhitelist },
        // connues une fois la demande marchande validée
        ...limitChecks.value.map((check) => ({
            ...check,
            fixLabel: check.onApps ? 'Mes applications' : 'Corriger',
            fix: check.onApps ? () => router.push({ name: 'app' }) : openWhitelist,
        })),
    ]
})

/** Limites accordées au workspace, appliquées au passage en production. */
const limitChecks = computed(() => {
    const granted = limits.value
    if (!granted) return []
    const count = whitelistIps.value.length
    return [
        { label: `Place en production (${productionUsed.value} / ${granted.max_production_apps} utilisée)`, ok: !productionFull.value, onApps: true },
        { label: `${granted.max_whitelist_ips} adresse(s) au maximum (${count} enregistrée)`, ok: count <= granted.max_whitelist_ips, onApps: false },
        {
            label: `Whitelist : ${rangeRule(granted.min_cidr_prefix)}`,
            ok: whitelistIps.value.every((entry) => isRangeAllowed(entry.ip, granted.min_cidr_prefix)), onApps: false,
        },
    ]
})
const withinLimits = computed(() => limitChecks.value.every((check) => check.ok))
const appLabel = computed(() => app.value?.nom || app.value?.code || "l'application")

function ask(request: ConfirmRequest) {
    confirmError.value = ''
    confirmRequest.value = request
}

function dismissConfirm() {
    if (acting.value) return
    confirmRequest.value = null
}

async function runConfirm() {
    const request = confirmRequest.value
    if (!request || acting.value) return

    acting.value = true
    confirmError.value = ''
    try {
        await request.run()
        confirmRequest.value = null
    } catch (err: any) {
        confirmError.value = err?.message || "L'opération a échoué."
    } finally {
        acting.value = false
    }
}

// L'URL vient du détail rechargé après chaque modale (la liste du store n'est pas relue).
const webhookUrl = computed(() => detail.value ? (detail.value.webhook_url ?? null) : (app.value?.webhookUrl ?? null))
const webhookCount = computed(() => webhookUrl.value ? 1 : 0)

// Secret de signature des webhooks : masqué tant qu'on ne le demande pas.
const webhookSecret = ref('')
const secretBusy = ref(false)
const secretCopied = ref(false)

async function revealSecret() {
    if (!app.value || secretBusy.value) return
    secretBusy.value = true
    try {
        webhookSecret.value = await MerchantAppService.getWebhookSecret(String(app.value.id))
    } catch (err: any) {
        error.value = err?.message || 'Impossible de lire le secret de signature'
    } finally {
        secretBusy.value = false
    }
}

async function copySecret() {
    try {
        await navigator.clipboard.writeText(webhookSecret.value)
        secretCopied.value = true
        setTimeout(() => { secretCopied.value = false }, 1500)
    } catch { /* presse-papiers indisponible : le secret reste affiché */ }
}

function askRegenerateSecret() {
    if (!app.value) return
    ask({
        title: 'Régénérer le secret de signature ?',
        message: "L'ancien secret cessera de fonctionner immédiatement : mettez votre serveur à jour avec le nouveau, "
            + 'sinon vous rejetterez les webhooks de LupétoPay.',
        confirmLabel: 'Régénérer',
        danger: true,
        run: async () => {
            webhookSecret.value = await MerchantAppService.regenerateWebhookSecret(String(app.value!.id))
        },
    })
}

function askSuspend() {
    if (!app.value) return
    ask({
        title: "Suspendre l'application ?",
        message: `Les appels API de « ${appLabel.value} » seront refusés tant qu'elle reste suspendue. `
            + "Vous pourrez la réactiver à tout moment.",
        confirmLabel: 'Suspendre',
        danger: false,
        run: async () => {
            await appStore.suspendApp(String(app.value!.id))
            await reload()
        },
    })
}

function askActivate() {
    if (!app.value) return
    ask({
        title: "Réactiver l'application ?",
        message: `« ${appLabel.value} » acceptera de nouveau les appels API.`,
        confirmLabel: 'Réactiver',
        danger: false,
        run: async () => {
            await appStore.activateApp(String(app.value!.id))
            await reload()
        },
    })
}

function askDisable() {
    if (!app.value) return
    ask({
        title: "Désactiver l'application ?",
        message: `« ${appLabel.value} » sera définitivement désactivée. `
            + "Le backend refuse toute réactivation d'une application désactivée : "
            + "préférez la suspension si vous souhaitez pouvoir revenir en arrière.",
        confirmLabel: 'Désactiver',
        danger: true,
        run: async () => {
            await appStore.disableApp(String(app.value!.id))
            await reload()
        },
    })
}

function askSwitchProduction() {
    if (!app.value) return
    const isOwner = authStore.isWorkspaceOwner
    ask({
        title: isOwner ? 'Passer en Production ?' : 'Demander la mise en production ?',
        message: `« ${appLabel.value} » traitera des paiements réels. `
            + "Le passage exige une configuration complète et un workspace dont le KYC est validé."
            + (isOwner ? '' : " Le propriétaire du workspace devra approuver votre demande."),
        confirmLabel: isOwner ? 'Passer en Production' : 'Envoyer la demande',
        danger: false,
        run: async () => {
            const result: any = await appStore.switchEnvironment(String(app.value!.id), 'PRODUCTION')
            if (result?.pending_approval) {
                await router.push({ name: 'notifications' })
                return
            }
            await reload()
        },
    })
}

function askSwitchSandbox() {
    if (!app.value) return
    ask({
        title: 'Repasser en Sandbox ?',
        message: `« ${appLabel.value} » cessera de traiter des paiements réels et repassera en environnement de test.`,
        confirmLabel: 'Repasser en Sandbox',
        danger: true,
        run: async () => {
            await appStore.switchEnvironment(String(app.value!.id), 'SANDBOX')
            await reload()
        },
    })
}

function askDelete() {
    if (!app.value) return
    modal.openFormModal(AppDeleteModal, {
        appId: String(app.value.id),
        appName: app.value.nom,
        onDeleted: () => router.push({ name: 'app' }),
    })
}

// ---------------------------------------------------------------------
// Indicateurs : calculés sur les paiements réels de l'application
// ---------------------------------------------------------------------

const statsDays = 30
const stats = ref<ApplicationStats | null>(null)

async function loadStats() {
    const workspaceId = authStore.workspace?.id
    const id = app.value?.id
    if (!workspaceId || !id) return
    try {
        stats.value = await PaymentDashboardService.applicationStats(workspaceId, String(id), statsDays)
    } catch {
        stats.value = null // les cartes affichent « — » : pas de blocage de la page
    }
}
watch(() => app.value?.id, loadStats, { immediate: true })

interface Trend { direction: 'up' | 'down'; label: string; tone: 'success' | 'error' }

/** Variation relative en % ; absente si la période précédente est vide (division par zéro). `lowerIsBetter` inverse la couleur. */
function relativeTrend(current: number | null, previous: number | null, lowerIsBetter = false): Trend | null {
    if (current == null || previous == null || previous === 0) return null
    const pct = Math.round(((current - previous) / previous) * 1000) / 10
    const up = pct >= 0
    return { direction: up ? 'up' : 'down', label: `${Math.abs(pct)}% vs période préc.`, tone: up !== lowerIsBetter ? 'success' : 'error' }
}

const transactionsTrend = computed(() => relativeTrend(stats.value?.current.total ?? null, stats.value?.previous.total ?? null))
const amountTrend = computed(() => relativeTrend(stats.value?.current.amount ?? null, stats.value?.previous.amount ?? null))
const delayTrend = computed(() => relativeTrend(stats.value?.current.avg_seconds ?? null, stats.value?.previous.avg_seconds ?? null, true))

/** Le taux est déjà un pourcentage : on compare en points. */
const successTrend = computed<Trend | null>(() => {
    const current = stats.value?.current.success_rate
    const previous = stats.value?.previous.success_rate
    if (current == null || previous == null) return null
    const points = Math.round((current - previous) * 10) / 10
    return { direction: points >= 0 ? 'up' : 'down', label: `${Math.abs(points)} pt vs période préc.`, tone: points >= 0 ? 'success' : 'error' }
})

const transactionsSeries = computed(() => {
    const values = (stats.value?.series ?? []).map(point => point.total)
    return values.length ? values : [0, 0]
})

function formatDelay(seconds: number | null) {
    if (seconds == null) return '—'
    if (seconds < 60) return `${Math.round(seconds)} s`
    const minutes = Math.floor(seconds / 60)
    return `${minutes} min ${String(Math.round(seconds % 60)).padStart(2, '0')} s`
}
</script>
