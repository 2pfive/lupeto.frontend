<template>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Prénom" required>
                <TextInput v-model="firstname" />
            </FormField>
            <FormField label="Nom" required>
                <TextInput v-model="lastname" />
            </FormField>
            <FormField label="Téléphone" required class="sm:col-span-2">
                <TextInput v-model="telephone" type="tel" />
            </FormField>
        </div>

        <div class="flex items-center gap-2">
            <button type="submit" :disabled="!canSubmit"
                class="flex items-center justify-center gap-1.5 min-w-32 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                <template v-else>Enregistrer</template>
            </button>
            <ButtonOutline @click="emit('cancel')">Annuler</ButtonOutline>
        </div>
    </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import FormField from '../common/forms/FormField.vue';
import TextInput from '../common/forms/TextInput.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import ButtonOutline from '../common/buttons/ButtonOutline.vue';
import { AuthService } from '../../services/auth';
import { errorMessage } from '../../services/api/request';
import useAuthStore from '../../stores/auth';

const emit = defineEmits<{ saved: []; cancel: [] }>()

const authStore = useAuthStore()

const firstname = ref(String(authStore.user?.firstname ?? ''))
const lastname = ref(String(authStore.user?.lastname ?? ''))
const telephone = ref(String(authStore.user?.telephone ?? ''))
const loading = ref(false)
const error = ref('')

const changed = computed(() =>
    firstname.value.trim() !== authStore.user?.firstname ||
    lastname.value.trim() !== authStore.user?.lastname ||
    telephone.value.trim() !== (authStore.user?.telephone ?? '')
)

const canSubmit = computed(() =>
    !loading.value && changed.value && !!firstname.value.trim() && !!lastname.value.trim() && !!telephone.value.trim()
)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        const response = await AuthService.updateProfile({
            firstname: firstname.value.trim(),
            lastname: lastname.value.trim(),
            telephone: telephone.value.trim(),
        })
        authStore.updateUserInfo({
            firstname: response.data.firstname,
            lastname: response.data.lastname,
            telephone: response.data.telephone,
        })
        emit('saved')
    } catch (err) {
        error.value = errorMessage(err, 'La mise à jour du profil a échoué.')
    } finally {
        loading.value = false
    }
}
</script>
