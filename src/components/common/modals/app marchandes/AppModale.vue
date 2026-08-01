<template>
    <WizardModal title="Créer une nouvelle application"
        subtitle="Remplissez les informations ci-dessous pour créer une nouvelle application." :steps="steps"
        v-model:current-key="currentStepKey" :next-disabled="!canProceed" @close="close" @submit="createApp">

        <template #infos>
            <div class="flex flex-col gap-4">
                <div class="grid grid-cols-2 gap-4">
                    <FormField label="Nom de l'application" required>
                        <TextInput v-model="form.nom" placeholder="Ex: Mon application" />
                    </FormField>
                    <FormField label="Code de l'application" helper="Généré automatiquement, non modifiable.">
                        <ReadonlyCopyField :value="code" />
                    </FormField>
                </div>

                <FormField label="Description">
                    <TextareaInput v-model="form.description" placeholder="Décrivez brièvement votre application..." />
                </FormField>

                <div class="grid grid-cols-2 gap-4">
                    <FormField label="Pays" required>
                        <SelectInput v-model="form.pays" icon="Globe" placeholder="Sélectionner un pays"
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
                    <div class="flex items-center gap-2 px-3 py-2.5 rounded-xs border border-default bg-[#e5e1fb8a]">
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
                    <span>Ces clés sont générées automatiquement en environnement <strong>Sandbox</strong>. Vous pourrez
                        générer des clés de Production une fois votre application validée.</span>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <GeneratedSecretField label="Clé publique (Public Key)" :value="sandboxKeys.publicKey" />
                    <GeneratedSecretField label="Clé secrète (Secret Key)" :value="sandboxKeys.secretKey" />
                </div>

                <FormField label="IP Whitelist (optionnel)"
                    helper="Restreignez l'accès à votre API à certaines adresses IP. Laissez vide pour autoriser toutes les IP.">
                    <TagListInput v-model="form.whitelistIps" variant="chips" placeholder="Ajouter une adresse IP"
                        :validate="isValidIp" />
                </FormField>
            </div>
        </template>

        <template #redirections>
            <div class="flex flex-col gap-4">
                <FormField label="URLs de redirection après succès" required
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
                                }}</span></ConfigRow>
                        <ConfigRow label="Pays" :value="countryLabel || '—'" />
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
                        <ConfigRow label="Clé publique"><span class="font-mono text-[11px] text-main font-semibold">{{
                            sandboxKeys.publicKey.slice(0, 14) }}...</span></ConfigRow>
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
        </template>
    </WizardModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import SandboxIcon from '@iconify-vue/eos-icons/sandbox';
import WizardModal, { type WizardStep } from '../../wizard/WizardModal.vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import SelectInput from '../../forms/SelectInput.vue';
import TextareaInput from '../../forms/TextareaInput.vue';
import FileDropzone from '../../forms/FileDropzone.vue';
import TagListInput from '../../forms/TagListInput.vue';
import GeneratedSecretField from '../../forms/GeneratedSecretField.vue';
import ReadonlyCopyField from '../../forms/ReadonlyCopyField.vue';
import Checkbox from '../../forms/Checkbox.vue';
import TagComponent from '../../tags/TagComponent.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ConfigRow from '../../appDetails/ConfigRow.vue';
import useModalManager from '../../../../stores/useModalManager';
import { appRows, generateAppCode, countryOptions, currencyOptions, type AppRow } from '../../../../data/merchantApps';
import {
    apiKeysByApp, redirectUrlsByApp, whitelistIpsByApp, activityByApp, journalByApp,
    generateSandboxKeyPair, type RedirectUrl,
} from '../../../../data/merchantAppDetails';

const modal = useModalManager()
const router = useRouter()

const steps: WizardStep[] = [
    { key: 'infos', label: 'Informations générales', icon: 'Info', description: 'Renseignez les informations de base de votre application.' },
    { key: 'configuration', label: 'Configuration', icon: 'Settings', description: 'Paramètres techniques de votre application.' },
    { key: 'securite', label: 'Sécurité', icon: 'LockKeyhole', description: 'Clés API générées et adresses IP autorisées.' },
    { key: 'redirections', label: 'Redirections', icon: 'Link', description: "Configurez les URLs autorisées pour les redirections après paiement." },
    { key: 'resume', label: 'Résumé', icon: 'SquareCheckBig', description: 'Vérifiez attentivement toutes les informations avant de créer l’application.' },
]

const currentStepKey = ref(steps[0].key)

const code = generateAppCode()
const sandboxKeys = generateSandboxKeyPair()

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
        case 'redirections': return form.successUrls.length > 0
        case 'resume': return hasBasics && form.successUrls.length > 0
        default: return true
    }
})

function close() {
    modal.closeDynamicModal()
}

function createApp() {
    if (!canProceed.value) return

    const newId = appRows.length ? Math.max(...appRows.map(r => r.id)) + 1 : 0

    const newRow: AppRow = {
        id: newId,
        nom: form.nom.trim(),
        code,
        creePar: 'Admin ABC',
        environnement: 'SANDBOX',
        statut: 'valide',
        clesApi: 1,
        icon: 'Store',
        creeLe: "Aujourd'hui",
        derniereModification: "Aujourd'hui",
        pays: countryLabel.value,
        paysCode: form.pays,
        devise: form.devise,
        description: form.description.trim(),
        domain: '',
        callbackUrl: form.callbackUrl.trim() || undefined,
        webhookUrl: form.webhookUrl.trim() || undefined,
        timeoutSeconds: Number(form.timeoutSeconds),
        requetesApi: 0,
        requetesApiTrend: 0,
        transactions: 0,
        transactionsTrend: 0,
        webhooksActifs: form.webhookUrl ? 1 : 0,
        tempsMoyenMs: 0,
        tempsMoyenTrend: 0,
        disponibilite: 100,
        disponibiliteTrend: 0,
    }
    appRows.push(newRow)

    apiKeysByApp[newId] = [
        {
            id: 0, environnement: 'SANDBOX', status: 'active',
            maskedKey: `${sandboxKeys.publicKey.slice(0, 14)}...${sandboxKeys.publicKey.slice(-6)}`,
            fullKey: sandboxKeys.publicKey, creeLe: "Aujourd'hui", creeLeTs: Date.now(), derniereUtilisation: 'Jamais',
        },
    ]

    redirectUrlsByApp[newId] = [
        ...form.successUrls.map((url, i): RedirectUrl => ({ id: i, url, type: 'succes' })),
        ...form.failureUrls.map((url, i): RedirectUrl => ({ id: form.successUrls.length + i, url, type: 'echec' })),
    ]

    whitelistIpsByApp[newId] = form.whitelistIps.map((ip, i) => ({ id: i, ip, label: '' }))

    activityByApp[newId] = [
        { id: 0, group: "Aujourd'hui", icon: 'SquarePlus', title: 'Application créée', time: 'À présent', author: 'Admin ABC', role: 'Admin' },
    ]

    journalByApp[newId] = [
        { id: 0, dateHeure: new Date().toLocaleString('fr-FR'), utilisateur: 'Admin ABC', action: 'Application créée', type: 'ADMIN', ip: '—' },
    ]

    close()
    router.push({ name: 'app-details', params: { id: newId } })
}
</script>
