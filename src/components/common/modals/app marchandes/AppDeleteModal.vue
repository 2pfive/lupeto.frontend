<template>
    <SidePanel title="Supprimer l'application" @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <div class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="AlertTriangle" :size="14" class="shrink-0 mt-0.5" />
                <span>
                    « {{ appName }} » sera supprimée et toutes ses clés API seront révoquées : les paiements
                    qui les utilisent seront refusés. Cette action est irréversible.
                </span>
            </div>

            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <template v-if="step === 'details'">
                <FormField label="Motif de la suppression" required helper="10 caractères minimum.">
                    <TextareaInput v-model="reason" placeholder="Pourquoi supprimez-vous cette application ?" />
                </FormField>
                <FormField :label="`Saisissez « ${appName} » pour confirmer`" required>
                    <TextInput v-model="confirmName" :placeholder="appName" />
                </FormField>
            </template>

            <template v-else>
                <FormField label="Code de confirmation" required
                    :helper="`Code à 6 chiffres envoyé à ${sentTo}, valable 10 minutes.`">
                    <TextInput v-model="code" icon="ShieldCheck" placeholder="000000" />
                </FormField>
                <button type="button" @click="step = 'details'; error = ''"
                    class="text-xs font-semibold text-primary hover:underline cursor-pointer w-fit">
                    Revenir à l'étape précédente
                </button>
            </template>
        </form>

        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-error rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        {{ step === 'details' ? 'Recevoir le code par e-mail' : 'Supprimer définitivement' }}
                    </template>
                </button>
            </div>
        </template>
    </SidePanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import TextareaInput from '../../forms/TextareaInput.vue';
import SidePanel from '../../wizard/SidePanel.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';
import { MerchantAppService } from '../../../../services/merchant-app';

const props = defineProps<{
    appId: string
    appName: string
    onDeleted: () => void
}>()

const modal = useModalManager()

const step = ref<'details' | 'code'>('details')
const reason = ref('')
const confirmName = ref('')
const code = ref('')
const sentTo = ref('')
const loading = ref(false)
const error = ref('')

const canSubmit = computed(() => {
    if (loading.value) return false
    if (step.value === 'code') return code.value.trim().length === 6
    return reason.value.trim().length >= 10 && confirmName.value.trim() === props.appName.trim()
})

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    const payload = { reason: reason.value.trim(), confirm_name: confirmName.value.trim() }
    try {
        if (step.value === 'details') {
            const response: any = await MerchantAppService.requestDeletionCode(props.appId, payload)
            sentTo.value = response?.data?.sent_to ?? 'votre adresse e-mail'
            code.value = ''
            step.value = 'code'
        } else {
            await MerchantAppService.confirmDeletion(props.appId, { ...payload, code: code.value.trim() })
            modal.closeFormModal()
            props.onDeleted()
        }
    } catch (err: any) {
        error.value = err?.message || "La suppression a échoué"
    } finally {
        loading.value = false
    }
}
</script>
