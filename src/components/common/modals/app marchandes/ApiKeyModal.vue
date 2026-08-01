<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import FormField from '../../forms/FormField.vue';
import ReadonlyCopyField from '../../forms/ReadonlyCopyField.vue';
import TextInput from '../../forms/TextInput.vue';
import SidePanel from '../../wizard/SidePanel.vue';
import RadioButton from '../../forms/RadioButton.vue';
import SelectInput from '../../forms/SelectInput.vue';
// import ButtonOutline from '../../buttons/ButtonOutline.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import { apiKeysByApp, generateSandboxKeyPair } from '../../../../data/merchantAppDetails.ts';
import type { Environnement } from '../../../../data/merchantApps.ts';
import GeneratedSecretField from '../../forms/GeneratedSecretField.vue';
import GooeyBalls1Icon from '@iconify-vue/svg-spinners/gooey-balls-1';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';

const props = defineProps<{ appId: number }>()

const modal=useModalManager()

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
    environnement: 'sandbox',
    expiration: '0',
})

const viewmode = ref('form')
const generatedKeys = ref({ publicKey: '', secretKey: '' })

const canSubmit = computed(() => form.credentialName.trim().length > 0)

function computeExpireLe(days: string): string | undefined {
    const n = Number(days)
    if (!n) return undefined
    const date = new Date()
    date.setDate(date.getDate() + n)
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function handlePrimaryAction() {
    if (viewmode.value === 'form') {
        if (!canSubmit.value) return
        generatedKeys.value = generateSandboxKeyPair()

        const list = apiKeysByApp[props.appId] ?? (apiKeysByApp[props.appId] = [])
        const nextId = list.length ? Math.max(...list.map(k => k.id)) + 1 : 0
        list.push({
            id: nextId,
            environnement: form.environnement.toUpperCase() as Environnement,
            status: 'active',
            maskedKey: `${generatedKeys.value.publicKey.slice(0, 14)}...${generatedKeys.value.publicKey.slice(-6)}`,
            fullKey: generatedKeys.value.publicKey,
            creeLe: "Aujourd'hui",
            creeLeTs: Date.now(),
            derniereUtilisation: 'Jamais',
            expireLe: computeExpireLe(form.expiration),
        })

        viewmode.value = 'form2'
    }
}
</script>

<template>
    <SidePanel title="Générer une clé API" @close="modal.closeFormModal">
        <Transition name="step" mode="out-in">
            <form class="w-full flex flex-col gap-5" v-if="viewmode == 'form'" key="form">
                <FormField label="Base Url">
                    <ReadonlyCopyField value="https://lupetopay/api/v1/sandbox"></ReadonlyCopyField>
                </FormField>
                <FormField label="Credential name" required>
                    <TextInput v-model="form.credentialName" placeholder="Ex: api test"></TextInput>
                </FormField>
                <FormField label="Environnement">
                    <li class="flex items-center gap-2">
                        <RadioButton label="sandbox" v-model="form.environnement" name="environnement" value="sandbox"></RadioButton>
                        <RadioButton label="production" v-model="form.environnement" name="environnement" disabled value="production"></RadioButton>
                    </li>
                </FormField>
                <FormField label="Délai d'expiration">
                    <SelectInput v-model="form.expiration" :options="expirationOptions"></SelectInput>
                </FormField>
            </form>
            <div class="w-full flex flex-col gap-5" v-else key="form2">
                <FormField label="Base Url">
                    <ReadonlyCopyField value="https://lupetopay/api/v1/sandbox"></ReadonlyCopyField>
                </FormField>
                <GeneratedSecretField label="Clé publique (Public Key)" :value="generatedKeys.publicKey">
                </GeneratedSecretField>
                <GeneratedSecretField label="Clé secrète (Secret Key)" :value="generatedKeys.secretKey">
                </GeneratedSecretField>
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
                <button type="button" @click="handlePrimaryAction" :disabled="viewmode === 'form' && !canSubmit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <!-- {{ viewmode === 'form' ? 'Générer la clé API' : 'Télécharger' }} -->
                    <!-- <GooeyBalls1Icon height="1.5em" /> -->
                    <ThreeDotsBounceIcon height="1.5em" />
                </button>
                <!-- <ButtonOutline class="w-full flex justify-center items-center">
                    Générer la clé API
                </ButtonOutline> -->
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