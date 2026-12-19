<template>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <FormField label="Type de profil" required
            helper="Détermine la liste des pièces justificatives demandées pour le KYC.">
            <SelectInput v-model="form.profileType" :options="PROFILE_TYPES" icon="Store" />
        </FormField>
        <FormField :label="form.profileType === 'COMPANY' ? 'Raison sociale' : 'Nom commercial'" required>
            <TextInput v-model="form.raisonSociale" icon="Store" placeholder="Ex: Société ABC SARL" />
        </FormField>
        <FormField label="Secteur d'activité" required>
            <SelectInput v-model="form.secteurActivite" :options="BUSINESS_SECTORS" icon="Layers"
                placeholder="Sélectionner un secteur" />
        </FormField>
        <FormField label="Adresse légale" required>
            <TextInput v-model="form.adresseLegale" icon="Globe" placeholder="Ex: 12 avenue de la Paix, Brazzaville" />
        </FormField>
        <FormField label="Région" required>
            <SelectInput v-model="form.pays" :options="PARTNER_COUNTRIES" icon="Globe" placeholder="Sélectionner une région" />
        </FormField>

        <button v-can="'merchant_profile:update'" type="submit" :disabled="!canSubmit"
            class="flex items-center justify-center gap-1.5 w-full sm:w-fit sm:min-w-56 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
            <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
            <template v-else>Créer mon dossier marchand</template>
        </button>
    </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import FormField from '../common/forms/FormField.vue';
import TextInput from '../common/forms/TextInput.vue';
import SelectInput from '../common/forms/SelectInput.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import { BUSINESS_SECTORS, PARTNER_COUNTRIES, PartnerService, type ProfileType } from '../../services/partner';
import { errorMessage } from '../../services/api/request';

const props = defineProps<{
    workspaceId: string
}>()

const emit = defineEmits<{ created: [] }>()

const PROFILE_TYPES: { label: string; value: ProfileType }[] = [
    { label: 'Entreprise', value: 'COMPANY' },
    { label: 'Particulier / entrepreneur individuel', value: 'INDIVIDUAL' },
]

const form = reactive({
    // SelectInput émet une chaîne : la valeur est forcément l'une des options PROFILE_TYPES
    profileType: 'COMPANY' as string,
    raisonSociale: '',
    secteurActivite: '',
    adresseLegale: '',
    pays: '',
})

const loading = ref(false)
const error = ref('')

const canSubmit = computed(() =>
    !loading.value && !!form.raisonSociale.trim() && !!form.secteurActivite.trim() && !!form.adresseLegale.trim() && !!form.pays
)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        await PartnerService.createProfile({
            profileType: form.profileType as ProfileType,
            raisonSociale: form.raisonSociale.trim(),
            secteurActivite: form.secteurActivite.trim(),
            adresseLegale: form.adresseLegale.trim(),
            pays: form.pays,
            workspace_id: props.workspaceId,
        })
        emit('created')
    } catch (err) {
        error.value = errorMessage(err, 'La création du dossier marchand a échoué.')
    } finally {
        loading.value = false
    }
}
</script>
