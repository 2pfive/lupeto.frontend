<template>
    <SidePanel :title="isEdition ? 'Modifier l\'adresse IP' : 'Ajouter une adresse IP'"
        @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>
            <FormField label="Adresse IP ou plage CIDR" required
                :helper="helper">
                <TextInput v-model="ip" :placeholder="minCidrPrefix ? 'Ex: 197.214.10.25' : 'Ex: 197.214.10.25 ou 197.214.10.0/24'"></TextInput>
            </FormField>
            <FormField label="Libellé" required>
                <TextInput v-model="label" placeholder="Ex: Serveur Production"></TextInput>
            </FormField>
        </form>

        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        {{ isEdition ? 'Enregistrer' : "Ajouter l'IP" }}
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
import SidePanel from '../../wizard/SidePanel.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';
import { MerchantAppService } from '../../../../services/merchant-app';
import { rangeRule } from '../../../../composables/useWorkspaceLimits';
import type { WhitelistIp } from '../../../../data/merchantAppDetails';

/** `entry` fourni = modification de cette IP, sinon ajout. */
const props = defineProps<{
    appId: string
    entry?: WhitelistIp
    /** Plus grande plage autorisée, si l'application est en production. */
    minCidrPrefix?: number
}>()

const helper = computed(() => props.minCidrPrefix
    ? `Adresse IPv4/IPv6 du serveur qui appelle l'API. En production : ${rangeRule(props.minCidrPrefix)}.`
    : "Adresse IPv4/IPv6 du serveur qui appelle l'API, ou une plage (ex. 197.214.0.0/24). La plage 0.0.0.0/0 est refusée.")

const modal = useModalManager()

const isEdition = computed(() => !!props.entry)

const ip = ref(props.entry?.ip ?? '')
const label = ref(props.entry?.label ?? '')
const loading = ref(false)
const error = ref('')

const canSubmit = computed(() => ip.value.trim().length > 0 && label.value.trim().length > 0 && !loading.value)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        const payload = {
            ip_address: ip.value.trim(),
            label: label.value.trim(),
        }

        if (props.entry) {
            await MerchantAppService.updateWhitelistIp(props.appId, props.entry.id, payload)
        } else {
            await MerchantAppService.addWhitelistIp(props.appId, payload)
        }

        modal.closeFormModal()
    } catch (err: any) {
        error.value = err?.message || (props.entry
            ? "Une erreur est survenue lors de la mise à jour de l'adresse IP"
            : "Une erreur est survenue lors de l'ajout de l'adresse IP")
    } finally {
        loading.value = false
    }
}
</script>
