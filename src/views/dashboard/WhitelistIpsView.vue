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
                        <LucidIcon name="ShieldCheck"></LucidIcon>
                    </div>
                    <div class="flex flex-col gap-1">
                        <h4 class="text-[1rem] font-extrabold text-main">IP autorisées (Whitelist)</h4>
                        <span class="text-light text-xs font-semibold">Consultez et gérez les adresses IP autorisées
                            de cette application marchande.</span>
                    </div>
                </div>

                <div class="flex items-center gap-2">
                    <span class="font-extrabold text-main">{{ app.nom }}</span>
                    <CodeChip :code="app.code" />
                </div>
            </div>

            <div class="flex gap-2">
                <KpiCard class="w-48" title="Total IPs autorisées" :value="whitelistLimit ? `${ips.length} / ${whitelistLimit}` : `${ips.length}`" icon="ShieldCheck" color="primary" />
            </div>

            <DetailPanel title="Toutes les IPs autorisées">
                <template #action>
                    <ButtonOutline v-can="'app:update'" :disabled="whitelistFull" @click="openWhitelistIpForm">
                        <LucidIcon name="Plus" :size="14"></LucidIcon>
                        Ajouter une IP
                    </ButtonOutline>
                </template>

                <div v-if="whitelistFull"
                    class="flex items-start gap-2 bg-warning-soft text-warning rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="AlertTriangle" :size="14" class="shrink-0 mt-0.5" />
                    <span>Limite de {{ whitelistLimit }} adresse(s) atteinte pour une application en production.
                        Retirez une adresse, ou contactez LupétoPay pour relever la limite.</span>
                </div>

                <div v-if="ips.length" class="grid grid-cols-2 gap-3">
                    <div v-for="ip in ips" :key="ip.id" class="border border-default rounded-xs px-3">
                        <WhitelistIpRow :ip="ip" @edit="openWhitelistIpForm(ip)"
                            @remove="removeIp(ip.id)" />
                    </div>
                </div>
                <span v-else class="text-light font-semibold text-center py-6">Aucune IP autorisée pour cette
                    application</span>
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
import WhitelistIpRow from '../../components/common/appDetails/WhitelistIpRow.vue';
import { useAppDetail } from '../../composables/useAppDetail';
import { useWorkspaceLimits } from '../../composables/useWorkspaceLimits';
import type { WhitelistIp } from '../../data/merchantAppDetails';
import { MerchantAppService } from '../../services/merchant-app';
import useModalManager from '../../stores/useModalManager.ts';
import WhitelistIpModal from '../../components/common/modals/app marchandes/WhitelistIpModal.vue';

const route = useRoute();
const router = useRouter();
const modal = useModalManager()

const { app, whitelistIps: ips, loading, error, reload } = useAppDetail()

// la limite ne s'applique qu'en production
const { limits } = useWorkspaceLimits()
const productionLimits = computed(() => app.value?.environnement === 'PRODUCTION' ? limits.value : null)
const whitelistLimit = computed(() => productionLimits.value?.max_whitelist_ips ?? null)
const whitelistFull = computed(() => whitelistLimit.value !== null && ips.value.length >= whitelistLimit.value)

async function removeIp(ipId: number | string) {
    if (!app.value) return
    try {
        await MerchantAppService.removeWhitelistIp(String(app.value.id), ipId)
        await reload()
    } catch (err: any) {
        error.value = err?.message || "Échec du retrait de l'adresse IP"
    }
}

function openWhitelistIpForm(entry?: WhitelistIp) {
    if (!app.value) return
    modal.openFormModal(WhitelistIpModal, {
        appId: String(app.value.id),
        ...(entry ? { entry } : {}),
        ...(productionLimits.value ? { minCidrPrefix: productionLimits.value.min_cidr_prefix } : {}),
    })
}
</script>
