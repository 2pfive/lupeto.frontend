<template>
    <WizardModal title="Créer une nouvelle application"
        subtitle="Remplissez les informations ci-dessous pour créer une nouvelle application." :steps="steps"
        v-model:current-key="currentStepKey" :next-disabled="nextDisabled" :finish-label="finishLabel"
        @close="requestClose" @submit="createApp">

        <template #infos>
            <div class="flex flex-col gap-4">
                <div class="grid grid-cols-2 gap-4">
                    <FormField label="Nom de l'application" required>
                        <TextInput v-model="form.nom" placeholder="Ex: Mon application" />
                    </FormField>
                    <FormField label="Code de l'application"
                        helper="Attribué par le serveur au moment de la création.">
                        <ReadonlyCopyField v-if="code" :value="code" />
                        <div v-else
                            class="flex items-center gap-2 px-3 py-2.5 rounded-xs border border-default bg-[var(--color-background)]">
                            <LucidIcon name="Info" :size="14" class="text-light shrink-0" />
                            <span class="text-xs text-light">Attribué automatiquement après la création</span>
                        </div>
                    </FormField>
                </div>

                <FormField label="Description">
                    <TextareaInput v-model="form.description" placeholder="Décrivez brièvement votre application..." />
                </FormField>

                <div class="grid grid-cols-2 gap-4">
                    <FormField label="Région" required>
                        <SelectInput v-model="form.pays" icon="Globe" placeholder="Sélectionner une région"
                            :options="countryOptions">
                            <template #option="{ option }">
                                <component :is="option.flag" width="14" height="14" />
                                <span class="truncate">{{ option.label + ' - ' + option.value }}</span>
                            </template>
                        </SelectInput>
                    </FormField>
                    <FormField label="Devise" required>
                        <SelectInput v-model="form.devise" icon="Wallet" placeholder="Sélectionner une devise"
                            :options="currencyOptions" />
                    </FormField>
                </div>

                <FormField label="Environnement"
                    helper="Les nouvelles applications démarrent toujours en Sandbox. Vous pourrez passer en Production après validation.">
                    <div class="flex items-center gap-2 px-3 py-2.5 rounded-xs border border-default bg-[var(--color-primary-soft)]">
                        <SandboxIcon height="1.5em" class="text-primary" />
                        <span class="flex-1 text-xs font-semibold text-muted">Sandbox</span>
                        <TagComponent color="primary">Verrouillé</TagComponent>
                    </div>
                </FormField>

                <FormField label="Logo de l'application">
                    <FileDropzone v-model="form.logo" />
                </FormField>
            </div>
        </template>

        <template #configuration>
            <div class="flex flex-col gap-4 divide-y divide-[var(--color-border-light)]">
                <div class="grid grid-cols-2 gap-4 pb-5">
                    <FormField label="Timeout de requête (secondes)" required>
                        <TextInput v-model="form.timeoutSeconds" type="number" icon="Clock" />
                    </FormField>
                    <FormField label="URL de callback" helper="Endpoint appelé après un paiement.">
                        <TextInput v-model="form.callbackUrl" icon="Link" placeholder="https://monsite.com/callback" />
                    </FormField>
                </div>
                <div class="w-full flex flex-col gap-2 p-4 pt-2 border rounded-xs border-default ">
                    <div class="flex flex-col">
                        <h3 class="text-xs font-bold text-primary flex gap-1 items-center">Webhooks <LucidIcon name="Webhook" :size="14"></LucidIcon></h3>
                        <p class="text-[0.7rem] text-main mt-0.5">Spécifiez l'url qui récevra les événements de votre
                            application</p>
                    </div>
                    <FormField label="URL de webhook"
                        helper="Recevez les événements en temps réel (paiement, transaction, wallet).">
                        <TextInput v-model="form.webhookUrl" icon="Webhook" placeholder="https://monsite.com/webhook" />
                    </FormField>
                    <div class="flex flex-col gap-2.5">
                        <div>
                            <span class="text-xs font-semibold text-main">Événements à envoyer</span>
                            <p class="text-[11px] text-light mt-0.5">Sélectionnez les événements que vous souhaitez
                                recevoir.</p>
                        </div>
                        <div class="grid grid-cols-3 gap-x-4 gap-y-2.5">
                            <Checkbox v-for="event in webhookEventOptions" :key="event"
                                :model-value="form.webhookEvents.includes(event)"
                                @update:model-value="checked => toggleWebhookEvent(event, checked)" :label="event" />
                        </div>
                        <button type="button" @click="selectAllWebhookEvents"
                            class="flex items-center gap-2 bg-[var(--color-primary-soft)] text-primary text-[11px] font-medium rounded-xs px-3 py-2.5 cursor-pointer hover:opacity-80 transition-opacity w-fit">
                            <LucidIcon name="Info" :size="13" class="shrink-0" />
                            Sélectionner tout
                        </button>
                    </div>
                </div>

            </div>
        </template>

        <template #securite>
            <div class="flex flex-col gap-4 divide-y divide-[var(--color-border-light)]">
                <div
                    class="flex items-start gap-2 bg-[var(--color-primary-soft)] text-primary rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="Info" :size="14" class="shrink-0 mt-0.5" />
                    <span>Vos clés <strong>Sandbox</strong> sont générées automatiquement à cette étape et ne seront
                        affichées qu'une seule fois : conservez-les dans un environnement sécurisé. Vous pourrez générer
                        des clés de Production une fois votre application validée.</span>
                </div>

                <div v-if="preparing" class="flex flex-col items-center justify-center gap-2 py-8">
                    <ThreeDotsBounceIcon height="1.5em" class="text-primary" />
                    <span class="text-xs font-semibold text-muted">Génération de vos clés Sandbox…</span>
                </div>

                <div v-else-if="prepareError" class="flex flex-col items-center justify-center gap-4 py-10">
                    <div
                        class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                        <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                        <span>{{ prepareError }}</span>
                    </div>
                    <button type="button" @click="prepareApplication"
                        class="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90">
                        <LucidIcon name="RefreshCcw" :size="14" />
                        Réessayer
                    </button>
                </div>

                <template v-else>
                    <div class="flex flex-col gap-4">
                        <FormField label="Base URL">
                            <ReadonlyCopyField :value="baseUrl" />
                        </FormField>
                        <GeneratedSecretField label="Clé publique (Public Key)" :value="generatedKeys.publicKey" />
                        <GeneratedSecretField label="Clé secrète (Secret Key)" :value="generatedKeys.secretKey" />
                        <DownloadCredentialsButton :credentials="credentials" />
                    </div>
                </template>

                <FormField label="IP Whitelist (optionnel)"
                    helper="Restreignez l'accès à votre API à certaines adresses IP. Laissez vide pour autoriser toutes les IP.">
                    <TagListInput v-model="form.whitelistIps" variant="chips" placeholder="Ajouter une adresse IP"
                        :validate="isValidIp" />
                </FormField>
            </div>
        </template>

        <template #redirections>
            <div class="flex flex-col gap-4">
                <FormField label="URLs de redirection après succès (optionnel)"
                    helper="Vos utilisateurs seront redirigés ici après un paiement réussi.">
                    <TagListInput v-model="form.successUrls" variant="rows" placeholder="https://monsite.com/success"
                        :validate="isValidUrl" />
                </FormField>

                <FormField label="URLs de redirection en cas d'échec (optionnel)"
                    helper="Vos utilisateurs seront redirigés ici après un paiement échoué.">
                    <TagListInput v-model="form.failureUrls" variant="rows" placeholder="https://monsite.com/failure"
                        :validate="isValidUrl" />
                </FormField>
            </div>
        </template>

        <template #resume>
            <div class="flex flex-col gap-4">
                <div v-if="createError"
                    class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                    <span>{{ createError }}</span>
                </div>

                <div class="grid grid-cols-2 gap-4">
                <div class="border border-default rounded-xs p-4 flex flex-col gap-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span
                                class="w-7 h-7 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                                <LucidIcon name="Info" :size="14" />
                            </span>
                            <span class="text-xs font-extrabold text-main truncate">Informations générales</span>
                        </div>
                        <button type="button" @click="currentStepKey = 'infos'"
                            class="text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0">Modifier</button>
                    </div>
                    <div class="flex flex-col gap-2">
                        <ConfigRow label="Nom" :value="form.nom || '—'" />
                        <ConfigRow label="Code"><span class="font-mono text-[11px] text-main font-semibold">{{ code
                                || '—' }}</span></ConfigRow>
                        <ConfigRow label="Région" :value="countryLabel || '—'" />
                        <ConfigRow label="Devise" :value="form.devise || '—'" />
                        <ConfigRow label="Environnement">
                            <TagComponent color="blue">Sandbox</TagComponent>
                        </ConfigRow>
                    </div>
                </div>

                <div class="border border-default rounded-xs p-4 flex flex-col gap-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span
                                class="w-7 h-7 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                                <LucidIcon name="Settings" :size="14" />
                            </span>
                            <span class="text-xs font-extrabold text-main truncate">Configuration</span>
                        </div>
                        <button type="button" @click="currentStepKey = 'configuration'"
                            class="text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0">Modifier</button>
                    </div>
                    <div class="flex flex-col gap-2">
                        <ConfigRow label="Timeout" :value="`${form.timeoutSeconds} secondes`" />
                        <ConfigRow label="URL de callback" :value="form.callbackUrl || 'Non définie'" />
                        <ConfigRow label="URL de webhook" :value="form.webhookUrl || 'Non définie'" />
                    </div>
                </div>

                <div class="border border-default rounded-xs p-4 flex flex-col gap-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span
                                class="w-7 h-7 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                                <LucidIcon name="LockKeyhole" :size="14" />
                            </span>
                            <span class="text-xs font-extrabold text-main truncate">Sécurité</span>
                        </div>
                        <button type="button" @click="currentStepKey = 'securite'"
                            class="text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0">Modifier</button>
                    </div>
                    <div class="flex flex-col gap-2">
                        <ConfigRow label="Clés API">
                            <TagComponent :color="keysGenerated ? 'success' : 'warning'">
                                {{ keysGenerated ? 'Générées' : 'Non générées' }}
                            </TagComponent>
                        </ConfigRow>
                        <ConfigRow label="IP Whitelist"
                            :value="form.whitelistIps.length ? `${form.whitelistIps.length} adresse(s)` : 'Aucune restriction'" />
                    </div>
                </div>

                <div class="border border-default rounded-xs p-4 flex flex-col gap-2.5">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span
                                class="w-7 h-7 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center shrink-0">
                                <LucidIcon name="Link" :size="14" />
                            </span>
                            <span class="text-xs font-extrabold text-main truncate">Redirections</span>
                        </div>
                        <button type="button" @click="currentStepKey = 'redirections'"
                            class="text-[11px] font-semibold text-primary hover:underline cursor-pointer shrink-0">Modifier</button>
                    </div>
                    <div class="flex flex-col gap-2">
                        <ConfigRow label="URLs de succès" :value="`${form.successUrls.length} URL(s)`" />
                        <ConfigRow label="URLs d'échec"
                            :value="form.failureUrls.length ? `${form.failureUrls.length} URL(s)` : 'Aucune'" />
                    </div>
                </div>
            </div>
            </div>
        </template>
    </WizardModal>

    <ConfirmModal v-if="confirmingCancel" :title="cancelTitle" :message="cancelMessage"
        :confirm-label="createdApp ? 'Supprimer et quitter' : 'Abandonner'" cancel-label="Continuer l'édition"
        :danger="!!createdApp" :loading="cancelling" :error="cancelError" @confirm="confirmCancel"
        @cancel="dismissCancel" />
</template>

<script setup lang="ts">
import { API_BASE_URL } from '../../../../data/apiDocs';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import SandboxIcon from '@iconify-vue/eos-icons/sandbox';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import WizardModal, { type WizardStep } from '../../wizard/WizardModal.vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import SelectInput from '../../forms/SelectInput.vue';
import TextareaInput from '../../forms/TextareaInput.vue';
import FileDropzone from '../../forms/FileDropzone.vue';
import TagListInput from '../../forms/TagListInput.vue';
import GeneratedSecretField from '../../forms/GeneratedSecretField.vue';
import DownloadCredentialsButton from '../../buttons/DownloadCredentialsButton.vue';
import ReadonlyCopyField from '../../forms/ReadonlyCopyField.vue';
import Checkbox from '../../forms/Checkbox.vue';
import TagComponent from '../../tags/TagComponent.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ConfigRow from '../../appDetails/ConfigRow.vue';
import ConfirmModal from '../ConfirmModal.vue';
import useModalManager from '../../../../stores/useModalManager';
import { useAppStore } from '../../../../stores/app-merchant';
import useAuthStore from '../../../../stores/auth';
import { ApiKeyService } from '../../../../services/api-keys';
import { MerchantAppService, type CreateRedirectUrlDTO } from '../../../../services/merchant-app';
import { countryOptions, currencyOptions } from '../../../../data/merchantApps';
import type { ApiKeyCredentials } from '../../../../utils/credentials';

const modal = useModalManager()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const steps: WizardStep[] = [
    { key: 'infos', label: 'Informations générales', icon: 'Info', description: 'Renseignez les informations de base de votre application.' },
    { key: 'configuration', label: 'Configuration', icon: 'Settings', description: 'Paramètres techniques de votre application.' },
    { key: 'redirections', label: 'Redirections', icon: 'Link', description: "Configurez les URLs autorisées pour les redirections après paiement." },
    { key: 'securite', label: 'Sécurité', icon: 'LockKeyhole', description: 'Vos clés Sandbox sont générées automatiquement. Configurez les adresses IP autorisées.' },
    { key: 'resume', label: 'Résumé', icon: 'SquareCheckBig', description: 'Vérifiez attentivement toutes les informations avant de terminer.' },
]

const currentStepKey = ref(steps[0].key)

// Le code est genere cote serveur : inconnu tant que l'application n'existe pas.
const code = computed(() => createdApp.value?.code ?? '')

const creating = ref(false)
const createError = ref('')
const preparing = ref(false)
const prepareError = ref('')
const createdApp = ref<{ id: string; code: string } | null>(null)
const redirectUrlsSaved = ref(false)
const addedWhitelistIps = ref<string[]>([])
const generatedKeys = ref({ publicKey: '', secretKey: '' })
const keyExpiresAt = ref<string | null>(null)

const keysGenerated = computed(() => !!generatedKeys.value.publicKey)

const baseUrl = API_BASE_URL
const apiKeyName = 'Clé principale'

const credentials = computed<ApiKeyCredentials>(() => ({
    applicationName: form.nom.trim(),
    applicationCode: createdApp.value?.code,
    credentialName: apiKeyName,
    environment: 'SANDBOX',
    baseUrl,
    publicKey: generatedKeys.value.publicKey,
    secretKey: generatedKeys.value.secretKey,
    expiresAt: keyExpiresAt.value,
}))

const webhookEventOptions = [
    'payment.created', 'transaction.created', 'wallet.debited',
    'payment.completed', 'transaction.completed', 'wallet.credited',
    'payment.failed', 'transaction.failed', 'refund.processed',
]

const form = reactive({
    nom: '',
    description: '',
    pays: '',
    devise: '',
    timeoutSeconds: 30 as number,
    callbackUrl: '',
    webhookUrl: '',
    webhookEvents: [...webhookEventOptions] as string[],
    successUrls: [] as string[],
    failureUrls: [] as string[],
    whitelistIps: [] as string[],
    logo: null as File | null,
})

function toggleWebhookEvent(event: string, checked: boolean) {
    if (checked) {
        if (!form.webhookEvents.includes(event)) form.webhookEvents.push(event)
    } else {
        const index = form.webhookEvents.indexOf(event)
        if (index !== -1) form.webhookEvents.splice(index, 1)
    }
}

function selectAllWebhookEvents() {
    form.webhookEvents = [...webhookEventOptions]
}

const countryLabel = computed(() => countryOptions.find(c => c.value === form.pays)?.label ?? '')

// La devise suit la région choisie (chaque pays n'a qu'une devise proposée) : évite
// de la sélectionner deux fois pour la même information.
watch(() => form.pays, (pays) => {
    const devise = countryOptions.find(c => c.value === pays)?.devise
    if (devise) form.devise = devise
})

function isValidUrl(value: string) {
    try {
        const url = new URL(value)
        return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
        return false
    }
}

function isValidIp(value: string) {
    return /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(value) && value.split('.').every(n => Number(n) <= 255)
}

const canProceed = computed(() => {
    const hasBasics = form.nom.trim().length > 0 && !!form.pays && !!form.devise
    switch (currentStepKey.value) {
        case 'infos': return hasBasics
        case 'redirections': return true
        case 'securite': return !preparing.value && keysGenerated.value
        case 'resume': return hasBasics && keysGenerated.value
        default: return true
    }
})

const nextDisabled = computed(() => preparing.value || creating.value || !canProceed.value)

const finishLabel = "Voir l'application"

function close() {
    modal.closeDynamicModal()
}

// ---------------------------------------------------------------------
// Annulation
// ---------------------------------------------------------------------

const confirmingCancel = ref(false)
const cancelling = ref(false)
const cancelError = ref('')

/** Vrai dès que l'utilisateur a saisi quelque chose qu'il perdrait en fermant. */
const hasFormInput = computed(() =>
    form.nom.trim() !== ''
    || form.description.trim() !== ''
    || !!form.pays
    || !!form.devise
    || form.callbackUrl.trim() !== ''
    || form.webhookUrl.trim() !== ''
    || form.successUrls.length > 0
    || form.failureUrls.length > 0
    || form.whitelistIps.length > 0
    || !!form.logo
)

const cancelTitle = computed(() => createdApp.value
    ? "Supprimer l'application ?"
    : "Abandonner la création ?")

const cancelMessage = computed(() => createdApp.value
    ? `L'application « ${form.nom.trim() || createdApp.value.code} » a déjà été créée sur le serveur. `
    + "L'annulation la supprimera définitivement, ainsi que ses clés API, ses URLs de "
    + "redirection et ses IPs autorisées. Cette action est irréversible."
    : "Les informations saisies seront perdues.")

/** Point d'entrée unique de la fermeture : croix, bouton Annuler et touche Échap. */
function requestClose() {
    if (cancelling.value) return
    if (createdApp.value || hasFormInput.value) {
        cancelError.value = ''
        confirmingCancel.value = true
        return
    }
    close()
}

function dismissCancel() {
    if (cancelling.value) return
    confirmingCancel.value = false
}

async function confirmCancel() {
    if (cancelling.value) return
    cancelling.value = true
    cancelError.value = ''
    try {
        if (createdApp.value) {
            await appStore.purgeApp(createdApp.value.id)
            createdApp.value = null
        }
        close()
    } catch (err: any) {
        cancelError.value = err?.message || "Échec de la suppression de l'application."
    } finally {
        cancelling.value = false
    }
}

function handleEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    if (confirmingCancel.value) {
        dismissCancel()
        return
    }
    requestClose()
}

onMounted(() => {
    // La modale gère sa propre sortie : pas de fermeture par Échap ni par
    // l'overlay tant que l'utilisateur n'a pas confirmé.
    modal.setDynamicDismissible(false)
    document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleEscape)
    modal.setDynamicDismissible(true)
})

/**
 * Crée l'application, enregistre ses URLs de redirection puis génère ses clés.
 * Chaque étape est mémorisée : si l'une d'elles échoue, un nouvel appel
 * (bouton « Réessayer » ou retour sur l'étape) reprend où l'on s'est arrêté
 * au lieu de recréer une application orpheline.
 */
async function prepareApplication() {
    if (preparing.value || keysGenerated.value) return
    preparing.value = true
    prepareError.value = ''
    try {
        let app = createdApp.value

        if (!app) {
            const workspaceId = authStore.workspace?.id
            if (!workspaceId) throw new Error("Aucun workspace associé à votre compte.")

            const created = await appStore.createApp({
                workspace_id: workspaceId,
                name: form.nom.trim(),
                description: form.description.trim() || undefined,
                callback_url: form.callbackUrl.trim() || undefined,
                webhook_url: form.webhookUrl.trim() || undefined,
                timeout_seconds: Number(form.timeoutSeconds),
                country_code: form.pays,
                currency: form.devise,
            })
            app = { id: created.id, code: created.code }
            createdApp.value = app
        }

        if (!redirectUrlsSaved.value) {
            const redirectUrls: CreateRedirectUrlDTO[] = [
                ...form.successUrls.map((url) => ({ url, type: 'succes' })),
                ...form.failureUrls.map((url) => ({ url, type: 'echec' })),
            ]
            if (redirectUrls.length) {
                await MerchantAppService.updateRedirectUrls(app.id, redirectUrls)
            }
            redirectUrlsSaved.value = true
        }

        const keyResponse = await ApiKeyService.create({
            application_id: app.id,
            environnement: 'SANDBOX',
            credentials_name: apiKeyName,
            expires_in_days: 0,
        })
        keyExpiresAt.value = keyResponse.data.expires_at ?? null
        generatedKeys.value = {
            publicKey: keyResponse.data.public_key,
            secretKey: keyResponse.data.secret,
        }
    } catch (err: any) {
        prepareError.value = err?.message || "Une erreur est survenue lors de la génération de vos clés."
    } finally {
        preparing.value = false
    }
}

watch(currentStepKey, (key) => {
    if (key === 'securite') prepareApplication()
})

async function createApp() {
    if (creating.value) return

    if (!keysGenerated.value) {
        await prepareApplication()
        // Toujours pas de clés : on renvoie l'utilisateur sur l'étape fautive
        // plutôt que de fermer le wizard sur une application incomplète.
        if (!keysGenerated.value) {
            currentStepKey.value = 'securite'
            return
        }
    }

    const app = createdApp.value
    if (!app) return

    creating.value = true
    createError.value = ''
    try {
        for (const ip of form.whitelistIps) {
            if (addedWhitelistIps.value.includes(ip)) continue
            await MerchantAppService.addWhitelistIp(app.id, { ip_address: ip, label: '' })
            addedWhitelistIps.value.push(ip)
        }
        close()
        router.push({ name: 'app-details', params: { id: app.id } })
    } catch (err: any) {
        createError.value = err?.message || "Une erreur est survenue lors de la configuration de l'application."
    } finally {
        creating.value = false
    }
}
</script>
