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

            <!-- Section des kpiCards -->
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
            <!-- Fin de la Section des kpiCards -->
            <div class="grid grid-cols-3 gap-4">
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
                        <a v-else-if="app.domain" :href="`https://${app.domain}/callback`" target="_blank" rel="noopener"
                            class="text-primary hover:underline">{{ app.domain }}/callback</a>
                        <span v-else class="text-light">Non définie</span>
                    </ConfigRow>
                    <ConfigRow label="Webhook URL">
                        <a v-if="app.webhookUrl" :href="app.webhookUrl" target="_blank" rel="noopener"
                            class="text-primary hover:underline truncate">{{ app.webhookUrl }}</a>
                        <a v-else-if="app.domain" :href="`https://${app.domain}/webhook`" target="_blank" rel="noopener"
                            class="text-primary hover:underline">{{ app.domain }}/webhook</a>
                        <span v-else class="text-light">Non définie</span>
                    </ConfigRow>
                    <ConfigRow label="Timeout" :value="`${app.timeoutSeconds} secondes`" />
                    <ConfigRow label="Pays" :value="`${app.pays} (${app.paysCode})`" />
                    <ConfigRow label="Devise" :value="app.devise" />
                    <ConfigRow label="Code application" :value="app.code" />
                    <ConfigRow label="Créée le" :value="app.creeLe" />
                </DetailPanel>

                <DetailPanel title="Clés API">
                    <template #action>
                        <ButtonOutline @click="openApiKeyForm">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            Créer une clé
                        </ButtonOutline>
                    </template>

                    <div v-if="apiKeys.length" class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <ApiKeyCard v-for="key in apiKeys" :key="key.id" :api-key="key" @revoke="revokeKey" />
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
                        <ButtonOutline @click="openRedirectUrlForm">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            Ajouter une URL
                        </ButtonOutline>
                    </template>

                    <div class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <RedirectUrlRow v-for="url in redirectUrls" :key="url.id" :url="url" />
                    </div>

                    <template #footer>
                        <button type="button" @click="router.push({ name: 'redirect-urls', params: { id: app.id } })"
                            class="text-primary font-semibold cursor-pointer hover:underline">Voir
                            toutes les URLs</button>
                    </template>
                </DetailPanel>

                <DetailPanel title="IP autorisées (Whitelist)">
                    <template #action>
                        <ButtonOutline @click="openWhitelistIpForm">
                            <LucidIcon name="Plus" :size="14"></LucidIcon>
                            <span class="text-xs">Ajouter une IP</span>
                        </ButtonOutline>
                    </template>

                    <span v-if="!whitelistIps.length" class="text-light font-semibold text-center py-3">Aucune IP
                        autorisée</span>
                    <div v-else class="flex flex-col divide-y divide-[var(--color-border-light)]">
                        <WhitelistIpRow v-for="ip in whitelistIps" :key="ip.id" :ip="ip" @remove="removeIp(ip.id)" />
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
                    <ConfigRow label="Webhook" :value="app.webhooksActifs > 0 ? 'Configuré' : 'Non configuré'" />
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
                    <div class="grid grid-cols-2 gap-2">
                        <SoftActionButton icon="SquarePen" tone="primary">Modifier l'application</SoftActionButton>
                        <SoftActionButton icon="RefreshCcw" tone="primary">Régénérer les clés API</SoftActionButton>
                        <SoftActionButton icon="PauseCircle" tone="warning" @click="suspendApp">Suspendre
                            l'application</SoftActionButton>
                        <SoftActionButton icon="Power" tone="error" @click="disableApp">Désactiver
                            l'application</SoftActionButton>
                    </div>
                    <SoftActionButton icon="Trash2" tone="error" class="w-full" @click="deleteApp">Supprimer
                        l'application</SoftActionButton>
                </DetailPanel>
            </div>

            <div class="grid grid-cols-[1fr_2fr] gap-4">
                <DetailPanel title="Timeline d'activité">
                    <ActivityTimeline :entries="activity" :app-id="app.id" />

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

                    <span v-if="!journal.length" class="text-light font-semibold text-center py-3">Aucune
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
                                <tr v-for="entry in journal" :key="entry.id">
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
import FlagForCongoBrazzavilleIcon from '@iconify-vue/emojione/flag-for-congo-brazzaville';
import { avatarGradients, statutTheme, environnementTheme } from '../../data/merchantApps';
import {
    apiKeysByApp, latestApiKeysFor, redirectUrlsByApp, whitelistIpsByApp, activityByApp, journalByApp,
} from '../../data/merchantAppDetails';
import useModalManager from '../../stores/useModalManager.ts';
import ApiKeyModal from '../../components/common/modals/app marchandes/ApiKeyModal.vue';
import RedirectUrlModal from '../../components/common/modals/app marchandes/RedirectUrlModal.vue';
import WhitelistIpModal from '../../components/common/modals/app marchandes/WhitelistIpModal.vue';
import { useAppStore } from '../../stores/app-merchant.ts';
import useAuthStore from '../../stores/auth.ts';
import { storeToRefs } from 'pinia';
import { MerchantAppService, type MerchantAppDTO } from '../../services/merchant-app';
import { ApiKeyService } from '../../services/api-keys';
import {
    adaptApiKeysToUi, adaptRedirectUrlsToUi, adaptWhitelistIpsToUi,
    adaptAuditLogsToActivity, adaptAuditLogsToJournal,
    type BackendRedirectUrl, type BackendWhitelistIp, type BackendAuditLog,
} from '../../adapters/app-detail.adapter';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()
const appStore = useAppStore()
const authStore = useAuthStore()
const { appList } = storeToRefs(appStore)

const app = computed(() => appList.value.find(row => row.id === route.params.id));

const isRealApp = computed(() => {
    const id = app.value?.id
    return typeof id === 'string' && !/^\d+$/.test(id)
})

const detail = ref<MerchantAppDTO | null>(null)
const detailLoading = ref(false)
const detailError = ref('')

const mockApiKeys = computed(() => app.value ? latestApiKeysFor(app.value.id as number) : [])
const mockRedirectUrls = computed(() => app.value ? redirectUrlsByApp[app.value.id as number] ?? [] : [])
const mockWhitelistIps = computed(() => app.value ? whitelistIpsByApp[app.value.id as number] ?? [] : [])
const mockActivity = computed(() => app.value ? activityByApp[app.value.id as number] ?? [] : [])
const mockJournal = computed(() => app.value ? journalByApp[app.value.id as number] ?? [] : [])

const apiKeys = computed(() => isRealApp.value
    ? adaptApiKeysToUi(detail.value?.apiKeys ?? detail.value?.apiKey ?? [])
    : mockApiKeys.value)

const redirectUrls = computed(() => isRealApp.value
    ? adaptRedirectUrlsToUi((detail.value?.redirectUrls ?? []) as BackendRedirectUrl[])
    : mockRedirectUrls.value)

const whitelistIps = computed(() => isRealApp.value
    ? adaptWhitelistIpsToUi((detail.value?.whitelist ?? []) as BackendWhitelistIp[])
    : mockWhitelistIps.value)

const auditLogs = computed(() => (detail.value?.audit_logs ?? []) as BackendAuditLog[])

const activity = computed(() => isRealApp.value
    ? adaptAuditLogsToActivity(auditLogs.value)
    : mockActivity.value)

const journal = computed(() => isRealApp.value
    ? adaptAuditLogsToJournal(auditLogs.value)
    : mockJournal.value)

async function loadDetails() {
    const current = app.value
    if (!current || !isRealApp.value) return
    detailLoading.value = true
    detailError.value = ''
    try {
        const response = await MerchantAppService.getById(String(current.id))
        const payload = (response?.data && typeof response.data === 'object') ? response.data : response
        detail.value = payload ?? null
    } catch (err: any) {
        detailError.value = err?.message || "Échec du chargement des détails de l'application"
    } finally {
        detailLoading.value = false
    }
}

async function ensureApp() {
    if (!app.value && authStore.workspace?.id) {
        await appStore.fetchApp(authStore.workspace.id)
    }
    await loadDetails()
}

watch(
    () => route.params.id,
    ensureApp,
    { immediate: true },
)

let modalWasOpen = modal.formModal.isOpen
watch(() => modal.formModal.isOpen, (open) => {
    if (modalWasOpen && !open) {
        loadDetails()
    }
    modalWasOpen = open
})

function openApiKeyForm() {
    if (!app.value) return
    modal.openFormModal(ApiKeyModal, { appId: String(app.value.id) })
}

function openRedirectUrlForm() {
    if (!app.value) return
    modal.openFormModal(RedirectUrlModal, { appId: String(app.value.id), currentUrls: redirectUrls.value })
}

function openWhitelistIpForm() {
    if (!app.value) return
    modal.openFormModal(WhitelistIpModal, { appId: String(app.value.id) })
}

async function revokeKey(keyId: number | string) {
    if (!app.value) return
    if (isRealApp.value) {
        try {
            await ApiKeyService.revoke(String(keyId))
            await loadDetails()
        } catch (err: any) {
            console.error(err?.message)
        }
        return
    }
    const list = apiKeysByApp[app.value.id as number]
    if (!list) return
    const key = list.find(k => k.id === keyId)
    if (key) key.status = 'revoked'
}

async function removeIp(ipId: number | string) {
    if (!app.value) return
    if (isRealApp.value) {
        try {
            await MerchantAppService.removeWhitelistIp(String(app.value.id), ipId)
            await loadDetails()
        } catch (err: any) {
            console.error(err?.message)
        }
        return
    }
    const list = whitelistIpsByApp[app.value.id as number]
    if (!list) return
    const index = list.findIndex(ip => ip.id === ipId)
    if (index !== -1) list.splice(index, 1)
}

function suspendApp() {
    if (!app.value) return
    app.value.statut = 'suspended'
}

function disableApp() {
    if (!app.value) return
    app.value.statut = 'disabled'
}

function deleteApp() {
    if (!app.value) return
    const index = appList.value.findIndex(row => row.id === app.value!.id)
    if (index !== -1) appList.value.splice(index, 1)
    router.push({ name: 'app' })
}

function sparkline(rising: boolean) {
    return rising ? [2, 3, 3, 4, 10, 2, 5, 3, 6, 7] : [7, 6, 2, 5, 10, 4, 1, 3, 2, 8, 2]
}
</script>
