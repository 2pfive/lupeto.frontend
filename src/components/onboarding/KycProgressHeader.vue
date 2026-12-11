<template>
    <div class="bg-white border border-default rounded-xs p-4 flex flex-col gap-4">
        <div class="flex items-start justify-between flex-wrap gap-3">
            <div class="flex flex-col gap-1 min-w-0">
                <span class="text-sm font-extrabold text-main truncate">{{ onboarding.raison_sociale }}</span>
                <span class="text-[11px] text-light">
                    {{ onboarding.kyc_profile.type === 'COMPANY' ? 'Entreprise' : 'Particulier' }} ·
                    {{ onboarding.secteur_activite }} · {{ partnerCountryName(onboarding.pays) }}
                </span>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[11px] text-light font-semibold">KYC</span>
                <TagComponent :color="kycStatus.color">{{ kycStatus.label }}</TagComponent>
                <span class="text-[11px] text-light font-semibold ml-2">Demande marchande</span>
                <TagComponent :color="demandeStatus.color">{{ demandeStatus.label }}</TagComponent>
            </div>
        </div>

        <div class="border-y border-default py-5 -mx-4 px-4">
            <KycStepTimeline :current-index="currentStepIndex" :status="kyc.status" />
        </div>

        <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between text-[11px] font-semibold">
                <span class="text-muted">Pièces obligatoires approuvées</span>
                <span class="text-main">{{ approvedCount }} / {{ requiredCount }}</span>
            </div>
            <div class="h-1.5 rounded-full bg-[var(--color-border-light)] overflow-hidden">
                <div class="h-full bg-success transition-all" :style="{ width: `${progress}%` }"></div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import TagComponent from '../common/tags/TagComponent.vue';
import KycStepTimeline from './KycStepTimeline.vue';
import { partnerCountryName, type MerchantOnboarding } from '../../services/partner';
import { DEMANDE_STATUS, KYC_STATUS, KYC_STEPS } from '../../utils/kyc';

const props = defineProps<{
    onboarding: MerchantOnboarding
}>()

const kyc = computed(() => props.onboarding.kyc_profile)
const kycStatus = computed(() => KYC_STATUS[kyc.value.status])
const demande = computed(() => kyc.value.demandeMarchandes[0])
const demandeStatus = computed(() =>
    demande.value ? DEMANDE_STATUS[demande.value.status] : { label: 'Aucune', color: 'neutral' as const }
)

const currentStepIndex = computed(() => {
    // dossier validé : toutes les étapes sont franchies
    if (kyc.value.status === 'VALIDATED') return KYC_STEPS.length
    return Math.max(0, KYC_STEPS.findIndex((step) => step.value === kyc.value.step))
})

const requiredIds = computed(() =>
    (kyc.value.policy?.requirements ?? []).filter((r) => r.is_required).map((r) => r.id)
)
const requiredCount = computed(() => requiredIds.value.length)
const approvedCount = computed(() =>
    kyc.value.requirement_submissions.filter(
        (s) => s.status === 'APPROVED' && requiredIds.value.includes(s.requirement_id)
    ).length
)
const progress = computed(() =>
    requiredCount.value ? Math.round((approvedCount.value / requiredCount.value) * 100) : 0
)
</script>
