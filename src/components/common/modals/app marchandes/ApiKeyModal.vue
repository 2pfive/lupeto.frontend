<script setup lang="ts">
import { API_BASE_URL } from '../../../../data/apiDocs';
import { computed, reactive, ref } from 'vue';
import FormField from '../../forms/FormField.vue';
import ReadonlyCopyField from '../../forms/ReadonlyCopyField.vue';
import TextInput from '../../forms/TextInput.vue';
import SidePanel from '../../wizard/SidePanel.vue';
import RadioButton from '../../forms/RadioButton.vue';
import SelectInput from '../../forms/SelectInput.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import GeneratedSecretField from '../../forms/GeneratedSecretField.vue';
import DownloadCredentialsButton from '../../buttons/DownloadCredentialsButton.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';
import { ApiKeyService, type ApiKeyEnvironment } from '../../../../services/api-keys';
import type { ApiKeyCredentials } from '../../../../utils/credentials';

const props = defineProps<{
    appId: string
    appName?: string
    appCode?: string
    appEnvironment?: ApiKeyEnvironment
}>()

const modal = useModalManager()

// Les clés de production ne sont proposées que si l'application est elle-même en production.
const isProductionApp = computed(() => props.appEnvironment === 'PRODUCTION')

const baseUrl = API_BASE_URL

const expirationOptions = [
    {
        label: 'Jamais',
        value: '0',
    },
    {
        label: '90 jours',
        value: '90',
    },
    {
        label: '30 jours',
        value: '30',
    },
    {
        label: '1 semaine',
        value: '7',
    }
]

const form = reactive({
    credentialName: '',
    environnement: props.appEnvironment === 'PRODUCTION' ? 'production' : 'sandbox',
    expiration: '0',
})

const viewmode = ref('form')
const loading = ref(false)
const error = ref('')
const credentials = ref<ApiKeyCredentials>({ publicKey: '', secretKey: '' })

const canSubmit = computed(() => form.credentialName.trim().length > 0 && !loading.value)

async function handlePrimaryAction() {
    if (viewmode.value === 'form') {
        if (!canSubmit.value) return
        loading.value = true
        error.value = ''
        try {
            const response = await ApiKeyService.create({
                application_id: props.appId,
                environnement: form.environnement.toUpperCase() as ApiKeyEnvironment,
                credentials_name: form.credentialName.trim(),
                expires_in_days: Number(form.expiration),
            })
            credentials.value = {
                applicationName: props.appName,
                applicationCode: props.appCode,
                credentialName: form.credentialName.trim(),
                environment: response.data.environment,
                baseUrl,
                publicKey: response.data.public_key,
                secretKey: response.data.secret,
                expiresAt: response.data.expires_at ?? null,
            }
            viewmode.value = 'form2'
        } catch (err: any) {
            error.value = err?.message || "Une erreur est survenue lors de la génération de la clé API"
        } finally {
            loading.value = false
        }
    }
}
</script>

<template>
    <SidePanel title="Générer une clé API" @close="modal.closeFormModal">
        <Transition name="step" mode="out-in">
            <form class="w-full flex flex-col gap-5" v-if="viewmode == 'form'" key="form">
                <FormField label="Base Url">
                    <ReadonlyCopyField :value="baseUrl"></ReadonlyCopyField>
                </FormField>
                <div v-if="error"
                    class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                    <span>{{ error }}</span>
                </div>
                <FormField label="Credential name" required>
                    <TextInput v-model="form.credentialName" placeholder="Ex: api test"></TextInput>
                </FormField>
                <FormField label="Environnement">
                    <li class="flex items-center gap-2">
                        <RadioButton label="sandbox" v-model="form.environnement" name="environnement" value="sandbox"></RadioButton>
                        <RadioButton label="production" v-model="form.environnement" name="environnement" :disabled="!isProductionApp" value="production"></RadioButton>
                    </li>
                    <p v-if="!isProductionApp" class="text-[11px] text-light font-medium mt-1.5">
                        Passez l'application en production pour générer une clé de production.
                    </p>
                </FormField>
                <FormField label="Délai d'expiration">
                    <SelectInput v-model="form.expiration" :options="expirationOptions"></SelectInput>
                </FormField>
            </form>
            <div class="w-full flex flex-col gap-5" v-else key="form2">
                <FormField label="Base Url">
                    <ReadonlyCopyField :value="baseUrl"></ReadonlyCopyField>
                </FormField>
                <GeneratedSecretField label="Clé publique (Public Key)" :value="credentials.publicKey">
                </GeneratedSecretField>
                <GeneratedSecretField label="Clé secrète (Secret Key)" :value="credentials.secretKey">
                </GeneratedSecretField>
                <DownloadCredentialsButton :credentials="credentials" />
                <div
                    class="flex items-start gap-2 bg-[var(--color-primary-soft)] text-primary rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="Info" :size="14" class="shrink-0 mt-0.5" />
                    <span>
                        Conservez ces clés dans un environnement sécurisé. Pour des raisons de sécurité, elles ne seront
                        plus affichées après cette étape.
                        <br>
                        <br>
                        Ces identifiants sont nécessaires pour obtenir un jeton d'authentification (access token) et accéder
                        à l'API Lupeto.
                        Consultez la documentation pour savoir comment les utiliser.
                    </span>
                </div>
            </div>
        </Transition>
        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" v-if="viewmode === 'form'" :disabled="!canSubmit" @click="handlePrimaryAction"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        Générer la clé API
                        <LucidIcon name="KeyRound" :size="14" />
                    </template>
                </button>
                <button v-else type="button" @click="modal.closeFormModal"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90">
                    Fermer
                </button>
            </div>
        </template>
    </SidePanel>
</template>

<style scoped>
.step-enter-active,
.step-leave-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
}

.step-enter-from,
.step-leave-to {
    opacity: 0;
    transform: translateY(8px);
}
</style>
