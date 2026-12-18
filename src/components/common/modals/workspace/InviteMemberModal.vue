<template>
    <SidePanel title="Inviter un membre" @close="modal.closeFormModal()">
        <form class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <AlertMessage v-if="error">{{ error }}</AlertMessage>
            <AlertMessage tone="info">
                La personne invitée reçoit un email contenant un lien valable 7 jours. Si elle n'a pas encore de
                compte LupétoPay, elle pourra le créer depuis ce lien. Renvoyer l'invitation à la même adresse
                renouvelle le lien.
            </AlertMessage>

            <FormField label="Adresse email" required>
                <TextInput v-model="email" type="email" icon="Mail" placeholder="Ex: jane.doe@entreprise.com" />
            </FormField>

            <FormField label="Rôle" required helper="Le rôle détermine les permissions du membre dans le workspace.">
                <SelectInput v-model="role" :options="WORKSPACE_ROLES" icon="UserRoundCog" />
            </FormField>
        </form>

        <template #footer>
            <div class="w-full px-20 flex items-center justify-center">
                <button type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>Envoyer l'invitation</template>
                </button>
            </div>
        </template>
    </SidePanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SidePanel from '../../wizard/SidePanel.vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import SelectInput from '../../forms/SelectInput.vue';
import AlertMessage from '../../feedback/AlertMessage.vue';
import useModalManager from '../../../../stores/useModalManager.ts';
import useWorkspaceStore from '../../../../stores/workspace';
import { WORKSPACE_ROLES } from '../../../../utils/roles';
import { errorMessage } from '../../../../services/api/request';

const props = defineProps<{
    workspaceId: string
}>()

const modal = useModalManager()
const workspaceStore = useWorkspaceStore()

const email = ref('')
const role = ref(WORKSPACE_ROLES[0].value)
const loading = ref(false)
const error = ref('')

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

const canSubmit = computed(() => EMAIL_PATTERN.test(email.value.trim()) && !!role.value && !loading.value)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        await workspaceStore.inviteMember({
            email: email.value.trim().toLowerCase(),
            role: role.value,
            workspace_id: props.workspaceId,
        })
        modal.closeFormModal()
    } catch (err) {
        error.value = errorMessage(err, "Une erreur est survenue lors de l'envoi de l'invitation")
    } finally {
        loading.value = false
    }
}
</script>
