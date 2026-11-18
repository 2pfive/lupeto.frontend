<template>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
        <AlertMessage v-if="error">{{ error }}</AlertMessage>
        <AlertMessage v-if="success" tone="success">Votre mot de passe a été modifié.</AlertMessage>

        <FormField v-if="requireCurrent" label="Mot de passe actuel" required>
            <PasswordInput v-model="currentPassword" autocomplete="current-password" />
        </FormField>
        <FormField label="Nouveau mot de passe" required
            :helper="`Au moins ${PASSWORD_MIN_LENGTH} caractères, dont une lettre et un chiffre.`">
            <PasswordInput v-model="newPassword" autocomplete="new-password" />
        </FormField>
        <FormField label="Confirmer le nouveau mot de passe" required>
            <PasswordInput v-model="confirmation" autocomplete="new-password" />
        </FormField>

        <button type="submit" :disabled="!canSubmit"
            class="flex items-center justify-center gap-1.5 w-full sm:w-fit sm:min-w-48 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
            <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
            <template v-else>{{ submitLabel }}</template>
        </button>
    </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import FormField from '../common/forms/FormField.vue';
import PasswordInput from '../common/forms/PasswordInput.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import { AuthService } from '../../services/auth';
import { errorMessage } from '../../services/api/request';
import { PASSWORD_MIN_LENGTH, validateNewPassword } from '../../utils/password';
import useAuthStore from '../../stores/auth';

/**
 * requireCurrent = changement classique (ancien mot de passe demandé) ;
 * sinon remplacement du mot de passe temporaire.
 */
const props = withDefaults(defineProps<{
    requireCurrent?: boolean
    submitLabel?: string
}>(), {
    requireCurrent: true,
    submitLabel: 'Modifier le mot de passe',
})

const emit = defineEmits<{ changed: [] }>()

const authStore = useAuthStore()

const currentPassword = ref('')
const newPassword = ref('')
const confirmation = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

const canSubmit = computed(() =>
    !loading.value && !!newPassword.value && !!confirmation.value && (!props.requireCurrent || !!currentPassword.value)
)

async function submit() {
    if (!canSubmit.value) return
    success.value = false
    error.value = validateNewPassword(newPassword.value, confirmation.value)
    if (error.value) return
    if (props.requireCurrent && currentPassword.value === newPassword.value) {
        error.value = "Le nouveau mot de passe doit être différent de l'actuel."
        return
    }

    loading.value = true
    try {
        if (props.requireCurrent) {
            await AuthService.changePassword(currentPassword.value, newPassword.value)
        } else {
            await AuthService.forceChangePassword(newPassword.value)
        }
        authStore.markPasswordChanged()
        currentPassword.value = ''
        newPassword.value = ''
        confirmation.value = ''
        success.value = true
        emit('changed')
    } catch (err) {
        error.value = errorMessage(err, 'Le changement de mot de passe a échoué.')
    } finally {
        loading.value = false
    }
}
</script>
