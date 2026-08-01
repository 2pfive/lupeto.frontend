<template>
    <SidePanel title="Ajouter une adresse IP" @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <FormField label="Adresse IP" required>
                <TextInput v-model="ip" placeholder="Ex: 197.XXX.XX.10"></TextInput>
            </FormField>
            <FormField label="Libellé" required>
                <TextInput v-model="label" placeholder="Ex: Serveur Production"></TextInput>
            </FormField>
        </form>

        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    Ajouter l'IP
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
import useModalManager from '../../../../stores/useModalManager.ts';
import { whitelistIpsByApp } from '../../../../data/merchantAppDetails';

const props = defineProps<{ appId: number }>()

const modal = useModalManager()

const ip = ref('')
const label = ref('')

const canSubmit = computed(() => ip.value.trim().length > 0 && label.value.trim().length > 0)

function submit() {
    if (!canSubmit.value) return
    const list = whitelistIpsByApp[props.appId]
    const nextId = list.length ? Math.max(...list.map(i => i.id)) + 1 : 0
    list.push({ id: nextId, ip: ip.value.trim(), label: label.value.trim() })
    modal.closeFormModal()
}
</script>
