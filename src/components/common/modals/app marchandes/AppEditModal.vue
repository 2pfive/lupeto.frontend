<template>
    <SidePanel title="Modifier l'application" @close="modal.closeFormModal">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <FormField label="Code de l'application" helper="Attribué par le serveur, non modifiable.">
                <ReadonlyCopyField :value="app.code" />
            </FormField>

            <FormField label="Nom de l'application" required helper="50 caractères maximum.">
                <TextInput v-model="form.name" placeholder="Ex: Mon application" />
            </FormField>

            <FormField label="Description">
                <TextareaInput v-model="form.description" placeholder="Décrivez brièvement votre application..." />
            </FormField>

            <div class="grid grid-cols-2 gap-4">
                <FormField label="Région" required>
                    <SelectInput v-model="form.country_code" icon="Globe" placeholder="Sélectionner une région"
                        :options="countryOptions">
                        <template #option="{ option }">
                            <component :is="option.flag" width="14" height="14" />
                            <span class="truncate">{{ option.label + ' - ' + option.value }}</span>
                        </template>
                    </SelectInput>
                </FormField>
                <FormField label="Devise" required>
                    <SelectInput v-model="form.currency" icon="Wallet" placeholder="Sélectionner une devise"
                        :options="currencyOptions" />
                </FormField>
            </div>

            <FormField label="Timeout de requête (secondes)" required>
                <TextInput v-model="form.timeout_seconds" type="number" icon="Clock" />
            </FormField>

            <FormField label="URL de callback" helper="Endpoint appelé après un paiement. Doit être en https.">
                <TextInput v-model="form.callback_url" icon="Link" placeholder="https://monsite.com/callback" />
            </FormField>

            <FormField label="URL de webhook" helper="Recevez les événements en temps réel. Doit être en https.">
                <TextInput v-model="form.webhook_url" icon="Webhook" placeholder="https://monsite.com/webhook" />
            </FormField>
        </form>

        <template #footer>
            <div class="flex items-center justify-end gap-2">
                <ButtonOutline @click="modal.closeFormModal">Annuler</ButtonOutline>
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center gap-1.5 min-w-36 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        Enregistrer
                        <LucidIcon name="Check" :size="14" />
                    </template>
                </button>
            </div>
        </template>
    </SidePanel>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SidePanel from '../../wizard/SidePanel.vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import TextareaInput from '../../forms/TextareaInput.vue';
import SelectInput from '../../forms/SelectInput.vue';
import ReadonlyCopyField from '../../forms/ReadonlyCopyField.vue';
import ButtonOutline from '../../buttons/ButtonOutline.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import useModalManager from '../../../../stores/useModalManager';
import { useAppStore } from '../../../../stores/app-merchant';
import { countryOptions, currencyOptions, type AppRow } from '../../../../data/merchantApps';
import type { UpdateMerchantAppDTO } from '../../../../services/merchant-app';

const props = defineProps<{ app: AppRow }>()

const modal = useModalManager()
const appStore = useAppStore()

const loading = ref(false)
const error = ref('')

const form = reactive({
    name: props.app.nom ?? '',
    description: props.app.description ?? '',
    country_code: props.app.paysCode ?? '',
    currency: props.app.devise ?? '',
    timeout_seconds: props.app.timeoutSeconds ?? 30,
    callback_url: props.app.callbackUrl ?? '',
    webhook_url: props.app.webhookUrl ?? '',
})

const canSubmit = computed(() =>
    !loading.value
    && form.name.trim().length > 0
    && form.name.trim().length <= 50
    && !!form.country_code
    && !!form.currency
)

/** N'envoie que ce qui a changé : le backend ne touche aux champs fournis. */
function buildPayload(): UpdateMerchantAppDTO {
    const dto: UpdateMerchantAppDTO = {}

    if (form.name.trim() !== (props.app.nom ?? '')) dto.name = form.name.trim()
    if (form.description.trim() !== (props.app.description ?? '')) dto.description = form.description.trim()
    if (form.country_code !== props.app.paysCode) dto.country_code = form.country_code
    if (form.currency !== props.app.devise) dto.currency = form.currency
    if (Number(form.timeout_seconds) !== props.app.timeoutSeconds) dto.timeout_seconds = Number(form.timeout_seconds)
    if (form.callback_url.trim() !== (props.app.callbackUrl ?? '')) dto.callback_url = form.callback_url.trim()
    if (form.webhook_url.trim() !== (props.app.webhookUrl ?? '')) dto.webhook_url = form.webhook_url.trim()

    return dto
}

async function submit() {
    if (!canSubmit.value) return

    const dto = buildPayload()
    if (!Object.keys(dto).length) {
        modal.closeFormModal()
        return
    }

    loading.value = true
    error.value = ''
    try {
        await appStore.updateApp(String(props.app.id), dto)
        modal.closeFormModal()
    } catch (err: any) {
        error.value = err?.message || "Échec de la mise à jour de l'application."
    } finally {
        loading.value = false
    }
}
</script>
