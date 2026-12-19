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
                    <div
                        class="w-8 h-8 text-primary flex items-center justify-center rounded-xs bg-[var(--color-primary-soft)] shrink-0">
                        <LucidIcon name="NotepadTextDashed"></LucidIcon>
                    </div>
                    <div class="flex flex-col gap-1">
                        <h4 class="text-[1rem] font-extrabold text-main">Clés API</h4>
                        <span class="text-light text-xs font-semibold">Consultez et gérez les clés API de cette
                            application marchande.</span>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <span class="font-extrabold text-main">{{ app.nom }}</span>
                    <CodeChip :code="app.code" />
                </div>
            </div>

            <div class="grid grid-cols-6 gap-2">
                <KpiCard title="Total clés" :value="`${keys.length}`" icon="KeyRound" color="primary" />
                <KpiCard title="Sandbox" :value="`${counts.sandbox}`" icon="FlaskConical" color="violet" />
                <KpiCard title="Production" :value="`${counts.production}`" icon="Rocket" color="blue" />
                <KpiCard title="Actives" :value="`${counts.active}`" icon="BadgeCheck" color="success" />
                <KpiCard title="Révoquées" :value="`${counts.revoked}`" icon="BadgeAlert" color="warning" />
                <KpiCard title="Expirées" :value="`${counts.expired}`" icon="Clock" color="violet" />
            </div>

            <DataTableComponent title="Toutes les clés API" search-placeholder="Rechercher une clé..."
                :columns="columns" :rows="filteredKeys" row-key="id" :page-size="10" rows-clickable
                @row-click="(row) => openApiKeyDetails(row as ApiKey)"
                empty-text="Aucune clé API créée pour cette application">
                <template #filters>
                    <TableFilterSelect v-model="filters.environnement" placeholder="Environnement"
                        :options="environnementFilterOptions" />
                    <TableFilterSelect v-model="filters.statut" placeholder="Statut" :options="statutFilterOptions" />
                    <ButtonOutline v-can="'api_key:create'" @click="openApiKeyForm">
                        <LucidIcon name="Plus" :size="14"></LucidIcon>
                        Créer une nouvelle clé
                    </ButtonOutline>
                </template>

                <template #environnement="{ value }">
                    <span class="text-main">{{ apiKeyEnvLabel[value as Environnement] }}</span>
                </template>

                <template #status="{ value }">
                    <TagComponent :color="apiKeyStatusTheme[value as ApiKeyStatus].color">
                        {{ apiKeyStatusTheme[value as ApiKeyStatus].label }}
                    </TagComponent>
                </template>

                <template #maskedKey="{ row }">
                    <ApiKeyRevealCell :api-key="(row as ApiKey)" />
                </template>

                <template #derniereUtilisation="{ value }">
                    <span class="text-muted">{{ value }}</span>
                </template>

                <template #expireLe="{ value }">
                    <span class="text-muted">{{ value ?? '—' }}</span>
                </template>

                <template #actions="{ row }">
                    <ActionsMenu :items="menuItemsFor(row as ApiKey)" />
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
import { computed, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import DataTableComponent from '../../components/common/tables/DataTableComponent.vue';
import TableFilterSelect from '../../components/common/tables/TableFilterSelect.vue';
import type { TableColumn } from '../../components/common/tables/TableComponent.vue';
import ActionsMenu, { type ActionMenuItem } from '../../components/common/menu/ActionsMenu.vue';
import ApiKeyRevealCell from '../../components/common/appDetails/ApiKeyRevealCell.vue';
import type { Environnement } from '../../data/merchantApps';
import { apiKeyEnvLabel, apiKeyStatusTheme, type ApiKey, type ApiKeyStatus } from '../../data/merchantAppDetails';
import { useAppDetail } from '../../composables/useAppDetail';
import { ApiKeyService } from '../../services/api-keys';
import useModalManager from '../../stores/useModalManager.ts';
import ApiKeyModal from '../../components/common/modals/app marchandes/ApiKeyModal.vue';
import ApiKeyDetailsModal from '../../components/common/modals/app marchandes/ApiKeysDetails.vue';
import useAuthStore from '../../stores/auth';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()
const auth = useAuthStore()
const DENIED = "Vous n'êtes pas autorisé à effectuer cette opération"

const { app, apiKeys, loading, error, reload } = useAppDetail()

const keys = apiKeys

const counts = computed(() => ({
    sandbox: keys.value.filter(k => k.environnement === 'SANDBOX').length,
    production: keys.value.filter(k => k.environnement === 'PRODUCTION').length,
    active: keys.value.filter(k => k.status === 'active').length,
    revoked: keys.value.filter(k => k.status === 'revoked').length,
    expired: keys.value.filter(k => k.status === 'expired').length,
}))

const filters = reactive({ environnement: '', statut: '' })

const filteredKeys = computed(() => keys.value.filter(k => {
    if (filters.environnement && k.environnement !== filters.environnement) return false
    if (filters.statut && k.status !== filters.statut) return false
    return true
}))

const environnementFilterOptions = [
    { label: 'Production', value: 'PRODUCTION' },
    { label: 'Sandbox', value: 'SANDBOX' },
]

const statutFilterOptions = (Object.keys(apiKeyStatusTheme) as ApiKeyStatus[]).map(value => ({
    label: apiKeyStatusTheme[value].label,
    value,
}))

const columns: TableColumn[] = [
    { key: 'environnement', label: 'Environnement' },
    { key: 'status', label: 'Statut' },
    { key: 'maskedKey', label: 'Clé' },
    { key: 'creeLe', label: 'Créée le' },
    { key: 'derniereUtilisation', label: 'Dernière utilisation' },
    { key: 'expireLe', label: 'Expire le' },
    { key: 'actions', label: 'Actions' },
]

async function revokeKey(key: ApiKey) {
    try {
        await ApiKeyService.revoke(String(key.id))
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec de la révocation de la clé API"
    }
}

async function deleteKey(key: ApiKey) {
    try {
        await ApiKeyService.remove(String(key.id))
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec de la suppression de la clé API"
    }
}

/**
 * Le backend n'autorise la suppression definitive que d'une cle revoquee
 * ou expiree ; une cle active doit d'abord etre revoquee.
 */
function menuItemsFor(key: ApiKey): ActionMenuItem[] {
    if (key.status === 'active') {
        return [{ label: 'Révoquer la clé', icon: 'Trash2', danger: true, disabled: !auth.can('api_key:revoke'), disabledReason: DENIED, onSelect: () => revokeKey(key) }]
    }

    return [{ label: 'Supprimer définitivement', icon: 'Trash2', danger: true, disabled: !auth.can('api_key:revoke'), disabledReason: DENIED, onSelect: () => deleteKey(key) }]
}

function openApiKeyForm() {
    if (!app.value) return
    modal.openFormModal(ApiKeyModal, {
        appId: String(app.value.id),
        appName: app.value.nom,
        appCode: app.value.code,
        appEnvironment: app.value.environnement,
    })
}

const openApiKeyDetails = (apiKey: ApiKey) => {
    modal.openFormModal(ApiKeyDetailsModal, { apiKey: apiKey })
}   
</script>
