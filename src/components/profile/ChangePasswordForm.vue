<template>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
        <AlertMessage v-if="error">{{ error }}</AlertMessage>
        <AlertMessage v-if="success" tone="success">Votre mot de passe a été modifié.</AlertMessage>

        <template v-if="step === 'form'">
            <FormField v-if="requireCurrent" label="Mot de passe actuel" required>
                <PasswordInput v-model="currentPassword" autocomplete="current-password" />
            </FormField>
            <FormField label="Nouveau mot de passe" required
                :helper="`Au moins ${PASSWORD_MIN_LENGTH} caractères.`">
                <PasswordInput v-model="newPassword" autocomplete="new-password" />
            </FormField>
                <PasswordStrength :password="newPassword" />
            <FormField label="Confirmer le nouveau mot de passe" required>
                <PasswordInput v-model="confirmation" autocomplete="new-password" />
            </FormField>
        </template>

        <template v-else>
            <AlertMessage tone="info">
                Pour votre sécurité, un code de vérification a été envoyé à <strong>{{ sentTo }}</strong>.
                Il est valable 10 minutes.
            </AlertMessage>
            <FormField label="Code de vérification" required>
                <TextInput v-model="code" icon="ShieldCheck" placeholder="000000" />
            </FormField>
            <button type="button" @click="backToForm"
                class="text-xs font-semibold text-primary hover:underline cursor-pointer w-fit">
                Modifier mes informations ou renvoyer un code
            </button>
        </template>

        <button type="submit" :disabled="!canSubmit"
            class="flex items-center justify-center gap-1.5 w-full sm:w-fit sm:min-w-48 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
            <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
            <template v-else>{{ buttonLabel }}</template>
        </button>
    </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import FormField from '../common/forms/FormField.vue';
import PasswordInput from '../common/forms/PasswordInput.vue';
import TextInput from '../common/forms/TextInput.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import { AuthService } from '../../services/auth';
import { errorMessage } from '../../services/api/request';
import { PASSWORD_MIN_LENGTH, validateNewPassword } from '../../utils/password';
import PasswordStrength from '../common/forms/PasswordStrength.vue';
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

// changement classique : 1) mots de passe, 2) code reçu par e-mail ; remplacement d'un mot de passe temporaire : 1 étape
const step = ref<'form' | 'code'>('form')
const code = ref('')
const sentTo = ref('')

const canSubmit = computed(() => {
    if (loading.value) return false
    if (step.value === 'code') return code.value.trim().length === 6
    return !!newPassword.value && !!confirmation.value && (!props.requireCurrent || !!currentPassword.value)
})

const buttonLabel = computed(() => {
    if (!props.requireCurrent) return props.submitLabel
    return step.value === 'form' ? 'Recevoir le code par e-mail' : props.submitLabel
})

function backToForm() {
    step.value = 'form'
    code.value = ''
    error.value = ''
}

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
        if (props.requireCurrent && step.value === 'form') {
            sentTo.value = (await AuthService.requestPasswordChangeCode(currentPassword.value, newPassword.value)).data.sent_to
            code.value = ''
            step.value = 'code'
            return
        }

        if (props.requireCurrent) {
            await AuthService.changePassword(currentPassword.value, newPassword.value, code.value.trim())
        } else {
            await AuthService.forceChangePassword(newPassword.value)
        }
        authStore.markPasswordChanged()
        currentPassword.value = ''
        newPassword.value = ''
        confirmation.value = ''
        code.value = ''
        step.value = 'form'
        success.value = true
        emit('changed')
    } catch (err) {
        error.value = errorMessage(err, 'Le changement de mot de passe a échoué.')
    } finally {
        loading.value = false
    }
}
</script>
