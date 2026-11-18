<template>
    <DetailPanel title="Vérification KYC">
        <div v-if="state === 'loading' || (state === 'no-workspace' && authStore.loading)"
            class="flex items-center justify-center py-4">
            <ThreeDotsBounceIcon height="2em" class="text-primary" />
        </div>

        <AlertMessage v-else-if="state === 'error'">{{ error }}</AlertMessage>

        <AlertMessage v-else-if="state === 'no-workspace'" tone="info">
            La vérification est rattachée à un workspace. Créez ou rejoignez un workspace pour la démarrer.
        </AlertMessage>

        <template v-else>
            <div class="flex items-start gap-3">
                <span class="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    :class="onboarding?.kyc_profile.status === 'VALIDATED'
                        ? 'bg-[var(--color-success-soft)] text-[var(--color-success-strong)]'
                        : 'bg-[var(--color-primary-soft)] text-primary'">
                    <BadgeCheck :size="16" />
                </span>
                <div class="flex flex-col gap-1.5 min-w-0 flex-1">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-xs font-bold text-main">Statut du dossier</span>
                        <TagComponent :color="statusDisplay.color">{{ statusDisplay.label }}</TagComponent>
                    </div>
                    <p class="text-[11px] text-muted leading-relaxed">{{ description }}</p>
                </div>
            </div>

            <button v-if="actionLabel" type="button" @click="router.push({ name: 'onboarding' })"
                class="flex items-center justify-center gap-1.5 w-full sm:w-fit sm:min-w-48 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90">
                {{ actionLabel }}
                <ArrowRight :size="13" />
            </button>
        </template>
    </DetailPanel>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight, BadgeCheck } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import DetailPanel from '../common/appDetails/DetailPanel.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import TagComponent from '../common/tags/TagComponent.vue';
import useAuthStore from '../../stores/auth';
import { PartnerService, type MerchantOnboarding } from '../../services/partner';
import { errorMessage, type ServiceError } from '../../services/api/request';
import { KYC_STATUS, type StatusColor } from '../../utils/kyc';

type CardState = 'loading' | 'error' | 'no-workspace' | 'no-profile' | 'ready'

const router = useRouter()
const authStore = useAuthStore()

const state = ref<CardState>('loading')
const error = ref('')
const onboarding = ref<MerchantOnboarding | null>(null)

const workspaceId = computed(() => authStore.workspace?.id ?? '')

const statusDisplay = computed<{ label: string; color: StatusColor }>(() =>
    onboarding.value ? KYC_STATUS[onboarding.value.kyc_profile.status] : { label: 'Non démarrée', color: 'neutral' }
)

const description = computed(() => {
    if (!onboarding.value) {
        return authStore.isWorkspaceOwner
            ? 'Vérifiez votre activité pour pouvoir passer vos applications marchandes en production.'
            : "Le propriétaire du workspace n'a pas encore démarré la vérification."
    }
    switch (onboarding.value.kyc_profile.status) {
        case 'VALIDATED': return 'Votre activité est vérifiée : vos applications peuvent passer en production.'
        case 'REJECTED': return 'Le dossier a été rejeté définitivement. Contactez le support LupétoPay.'
        case 'ACTION_REQUIRED': return 'Certaines pièces ont été rejetées et doivent être corrigées.'
        case 'IN_REVIEW': return "Vos pièces sont en cours d'examen par l'équipe LupétoPay."
        default: return 'Des pièces justificatives restent à fournir.'
    }
})

const actionLabel = computed(() => {
    if (!onboarding.value) return authStore.isWorkspaceOwner ? 'Démarrer la vérification' : ''
    const status = onboarding.value.kyc_profile.status
    if (authStore.isWorkspaceOwner && (status === 'PENDING' || status === 'ACTION_REQUIRED')) return 'Compléter mon dossier'
    return 'Voir le dossier'
})

async function load() {
    if (!workspaceId.value) {
        // le template affiche un chargement tant que /client/me est en cours
        state.value = 'no-workspace'
        return
    }
    state.value = 'loading'
    try {
        const ownerId = await PartnerService.resolveOwnerId(
            workspaceId.value, authStore.user?.id ?? '', authStore.isWorkspaceOwner
        )
        onboarding.value = (await PartnerService.getOnboarding(ownerId)).data
        state.value = 'ready'
    } catch (err) {
        if ((err as ServiceError)?.status === 404) {
            onboarding.value = null
            state.value = 'no-profile'
            return
        }
        error.value = errorMessage(err, 'Impossible de récupérer le statut de vérification.')
        state.value = 'error'
    }
}

// Le workspace n'est pas persisté : il arrive avec /client/me au démarrage de l'app.
watch(workspaceId, load, { immediate: true })
</script>
