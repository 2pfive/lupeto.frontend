<template>
    <SidePanel title="Ajouter une URL de redirection" @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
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
                    Ajouter l'URL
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
import useModalManager from '../../../../stores/useModalManager.ts';
import { redirectUrlsByApp, redirectTypeTheme, type RedirectType } from '../../../../data/merchantAppDetails';

const props = defineProps<{ appId: number }>()

const modal = useModalManager()

const url = ref('')
const type = ref<string>('succes')

const typeOptions = (Object.keys(redirectTypeTheme) as RedirectType[]).map(value => ({
    label: redirectTypeTheme[value].label,
    value,
}))

const canSubmit = computed(() => url.value.trim().length > 0)

function submit() {
    if (!canSubmit.value) return
    const list = redirectUrlsByApp[props.appId]
    const nextId = list.length ? Math.max(...list.map(u => u.id)) + 1 : 0
    list.push({ id: nextId, url: url.value.trim(), type: type.value as RedirectType })
    modal.closeFormModal()
}
</script>
