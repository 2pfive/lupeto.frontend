<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <button type="button" @click="router.push({ name: 'profile' })"
            class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
            <ArrowLeft :size="14" />
            Retour au profil
        </button>

        <PageHeader :icon="BadgeCheck" title="Vérification KYC"
            subtitle="Constituez votre dossier de vérification pour pouvoir passer vos applications en production.">
            <ButtonOutline v-if="state === 'ready'" @click="load">
                <RefreshCcw :size="14" /> Actualiser
            </ButtonOutline>
        </PageHeader>

        <div v-if="state === 'loading' || (state === 'no-workspace' && authStore.loading)"
            class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement du dossier…</span>
        </div>

        <AlertMessage v-else-if="state === 'error'">{{ loadError }}</AlertMessage>

        <div v-else-if="state === 'no-workspace'" class="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <span class="text-main font-bold">Aucun workspace</span>
            <span class="text-light text-xs">Le dossier marchand est rattaché à un workspace : créez-en un d'abord.</span>
            <ButtonOutline @click="router.push({ name: 'workspace-config' })">Créer un workspace</ButtonOutline>
        </div>

        <template v-else-if="state === 'no-profile'">
            <DetailPanel v-if="authStore.isWorkspaceOwner" title="Créer votre dossier marchand" class="max-w-2xl">
                <p class="text-xs text-muted leading-relaxed">
                    Ces informations identifient l'entité qui encaisse les paiements. Elles déterminent la liste des
                    pièces justificatives qui vous seront demandées à l'étape suivante.
                </p>
                <MerchantProfileForm :workspace-id="workspaceId" @created="load" />
            </DetailPanel>
            <AlertMessage v-else tone="info">
                Aucun dossier marchand n'a encore été créé pour ce workspace. Seul son propriétaire peut le créer.
            </AlertMessage>
        </template>

        <template v-else-if="state === 'ready' && onboarding">
            <KycProgressHeader :onboarding="onboarding" />

            <AlertMessage v-if="onboarding.kyc_profile.status === 'VALIDATED'" tone="success">
                Votre dossier est validé. Vous pouvez passer vos applications marchandes en production.
            </AlertMessage>
            <AlertMessage v-else-if="onboarding.kyc_profile.status === 'REJECTED'">
                Votre dossier a été rejeté définitivement. Contactez le support LupétoPay pour plus d'informations.
            </AlertMessage>
            <AlertMessage v-else-if="!authStore.isWorkspaceOwner" tone="info">
                Seul le propriétaire du workspace peut déposer les pièces du dossier. Vous en voyez ici l'avancement.
            </AlertMessage>

            <div class="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
                <div class="xl:col-span-2 flex flex-col gap-3">
                    <RequirementCard v-for="requirement in requirements" :key="requirement.id"
                        :requirement="requirement" :submission="submissionsByRequirement[requirement.id]"
                        :editable="canSubmitDossier" v-model="drafts[requirement.id]" />

                    <div v-if="canSubmitDossier"
                        class="sticky bottom-0 bg-white border border-default rounded-xs p-3 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm">
                        <div class="flex-1 min-w-0 flex flex-col gap-2">
                            <AlertMessage v-if="submitError">{{ submitError }}</AlertMessage>
                            <AlertMessage v-else-if="submitSuccess" tone="success">
                                Pièces envoyées. Elles seront examinées par l'équipe LupétoPay.
                            </AlertMessage>
                            <span v-else class="text-[11px] text-muted font-semibold">
                                {{ readyCount ? `${readyCount} pièce(s) prête(s) à être envoyée(s).` : 'Renseignez les pièces à fournir puis envoyez-les.' }}
                            </span>
                        </div>
                        <button v-can="'merchant_profile:update'" type="button" :disabled="!readyCount || submitting" @click="submit"
                            class="flex items-center justify-center gap-1.5 min-w-44 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                            <ThreeDotsBounceIcon v-if="submitting" height="1.5em" />
                            <template v-else><Send :size="13" /> Envoyer les pièces</template>
                        </button>
                    </div>
                </div>

                <DetailPanel title="Suivi de la demande">
                    <DemandeTimeline :histories="onboarding.kyc_profile.demandeMarchandes[0]?.histories ?? []" />
                </DetailPanel>
            </div>
        </template>
    </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, BadgeCheck, RefreshCcw, Send } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import MerchantProfileForm from '../../components/onboarding/MerchantProfileForm.vue';
import KycProgressHeader from '../../components/onboarding/KycProgressHeader.vue';
import RequirementCard from '../../components/onboarding/RequirementCard.vue';
import DemandeTimeline from '../../components/onboarding/DemandeTimeline.vue';
import useAuthStore from '../../stores/auth';
import {
    PartnerService, requirementJsonFields, requirementKey,
    type KycSubmission, type MerchantOnboarding, type RequirementDraft,
} from '../../services/partner';
import { errorMessage, type ServiceError } from '../../services/api/request';

type PageState = 'loading' | 'error' | 'no-workspace' | 'no-profile' | 'ready'

const router = useRouter()
const authStore = useAuthStore()

const state = ref<PageState>('loading')
const loadError = ref('')
const ownerId = ref('')
const onboarding = ref<MerchantOnboarding | null>(null)
const drafts = reactive<Record<string, RequirementDraft>>({})
const submitting = ref(false)
const submitError = ref('')
const submitSuccess = ref(false)

const workspaceId = computed(() => authStore.workspace?.id ?? '')

const requirements = computed(() => onboarding.value?.kyc_profile.policy?.requirements ?? [])

const submissionsByRequirement = computed(() =>
    Object.fromEntries(
        (onboarding.value?.kyc_profile.requirement_submissions ?? []).map((s) => [s.requirement_id, s])
    ) as Record<string, KycSubmission>
)

const canSubmitDossier = computed(() => {
    const status = onboarding.value?.kyc_profile.status
    return authStore.isWorkspaceOwner && status !== 'VALIDATED' && status !== 'REJECTED'
})

function draftHasContent(draft: RequirementDraft | undefined) {
    if (!draft) return false
    return !!draft.text.trim() || draft.files.length > 0 || Object.values(draft.json).some((v) => v.trim())
}

/** Requirements renseignés, soumissibles et pas encore approuvés. */
const readyRequirements = computed(() =>
    requirements.value.filter((r) =>
        requirementKey(r) !== null
        && submissionsByRequirement.value[r.id]?.status !== 'APPROVED'
        && draftHasContent(drafts[r.id])
    )
)
const readyCount = computed(() => readyRequirements.value.length)

function resetDrafts() {
    for (const key of Object.keys(drafts)) delete drafts[key]
    for (const requirement of requirements.value) {
        drafts[requirement.id] = { text: '', json: {}, files: [] }
    }
}

/** Le dossier marchand est indexé sur le compte propriétaire du workspace. */
function resolveOwnerId() {
    return PartnerService.resolveOwnerId(workspaceId.value, authStore.user?.id ?? '', authStore.isWorkspaceOwner)
}

async function load() {
    if (!workspaceId.value) {
        // le template affiche un chargement tant que /client/me est en cours
        state.value = 'no-workspace'
        return
    }
    state.value = 'loading'
    loadError.value = ''
    try {
        ownerId.value = ownerId.value || await resolveOwnerId()
        const response = await PartnerService.getOnboarding(ownerId.value)
        onboarding.value = response.data
        resetDrafts()
        state.value = 'ready'
    } catch (err) {
        if ((err as ServiceError)?.status === 404) {
            onboarding.value = null
            state.value = 'no-profile'
            return
        }
        loadError.value = errorMessage(err, 'Impossible de charger le dossier marchand.')
        state.value = 'error'
    }
}

async function submit() {
    if (!readyCount.value || submitting.value) return
    submitting.value = true
    submitError.value = ''
    submitSuccess.value = false

    const values: Record<string, { text?: string; json?: Record<string, string> }> = {}
    const files: Record<string, File[]> = {}

    for (const requirement of readyRequirements.value) {
        const key = requirementKey(requirement) as string
        const draft = drafts[requirement.id]
        const entry: { text?: string; json?: Record<string, string> } = {}

        if (requirement.allow_text && draft.text.trim()) entry.text = draft.text.trim()

        const json = Object.fromEntries(
            requirementJsonFields(requirement)
                .map((field) => [field, draft.json[field]?.trim() ?? ''])
                .filter(([, value]) => value)
        )
        if (Object.keys(json).length) entry.json = json

        if (entry.text || entry.json) values[key] = entry
        if (requirement.allow_documents && draft.files.length) files[key] = draft.files
    }

    try {
        await PartnerService.submitKyc(ownerId.value, values, files)
        await load()
        submitSuccess.value = true
    } catch (err) {
        submitError.value = errorMessage(err, "L'envoi des pièces a échoué.")
    } finally {
        submitting.value = false
    }
}

// Le workspace n'est pas persisté : il arrive avec /client/me au démarrage de l'app.
watch(workspaceId, load, { immediate: true })
</script>
