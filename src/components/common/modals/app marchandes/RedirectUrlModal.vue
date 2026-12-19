<template>
    <SidePanel title="Ajouter une URL de redirection" @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>
            <FormField label="URL de redirection" required>
                <TextInput v-model="url" type="url" placeholder="https://monsite.com/callback"></TextInput>
            </FormField>
            <FormField label="Type">
                <SelectInput v-model="type" :options="typeOptions"></SelectInput>
            </FormField>
        </form>

        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        Ajouter l'URL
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
import SelectInput from '../../forms/SelectInput.vue';
import SidePanel from '../../wizard/SidePanel.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';
import { MerchantAppService } from '../../../../services/merchant-app';
import { redirectTypeTheme, type RedirectType, type RedirectUrl } from '../../../../data/merchantAppDetails';

const props = defineProps<{ appId: string; currentUrls?: RedirectUrl[] }>()

const modal = useModalManager()

const url = ref('')
const type = ref<string>('succes')
const loading = ref(false)
const error = ref('')

const typeOptions = (Object.keys(redirectTypeTheme) as RedirectType[]).map(value => ({
    label: redirectTypeTheme[value].label,
    value,
}))

const canSubmit = computed(() => url.value.trim().length > 0 && !loading.value)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        const urls = [
            ...(props.currentUrls ?? []),
            { url: url.value.trim(), type: type.value as RedirectType },
        ]
        await MerchantAppService.updateRedirectUrls(props.appId, urls)
        modal.closeFormModal()
    } catch (err: any) {
        error.value = err?.message || "Une erreur est survenue lors de l'ajout de l'URL"
    } finally {
        loading.value = false
    }
}
</script>
