<template>
    <AuthShell>
        <div class="w-full max-w-lg 2xl:max-w-xl flex flex-col gap-6">
            <RouterLink :to="{ name: 'login' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary w-fit">
                <ArrowLeft :size="14" />
                Retour à la connexion
            </RouterLink>

            <div class="flex flex-col gap-1">
                <h2 class="text-xl font-extrabold text-main">Nouveau mot de passe</h2>
                <p class="text-xs text-light font-medium">Choisissez le nouveau mot de passe de votre compte.</p>
            </div>

            <AlertMessage v-if="done" tone="success">
                Votre mot de passe a été réinitialisé et vos sessions ouvertes ont été fermées. Vous pouvez vous connecter.
            </AlertMessage>
            <AlertMessage v-else-if="!accountId || !token">
                Ce lien est incomplet : ouvrez-le depuis l'e-mail reçu, ou demandez-en un nouveau.
            </AlertMessage>
            <form v-else class="flex flex-col gap-4" @submit.prevent="submit">
                <AlertMessage v-if="error">{{ error }}</AlertMessage>
                <FormField label="Nouveau mot de passe" required
                    :helper="`Au moins ${PASSWORD_MIN_LENGTH} caractères.`">
                    <PasswordInput v-model="password" autocomplete="new-password" />
                </FormField>
                <PasswordStrength :password="password" />
                <FormField label="Confirmer le nouveau mot de passe" required>
                    <PasswordInput v-model="confirmation" autocomplete="new-password" />
                </FormField>
                <button type="submit" :disabled="loading || !password || !confirmation"
                    class="bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        Réinitialiser le mot de passe
                        <ArrowRight :size="14" />
                    </template>
                </button>
            </form>

            <RouterLink v-if="!done" :to="{ name: 'forgot-password' }"
                class="text-center text-xs font-semibold text-primary hover:underline">
                Demander un nouveau lien
            </RouterLink>
        </div>
    </AuthShell>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import AuthShell from '../components/auth/AuthShell.vue';
import { ArrowLeft, ArrowRight } from 'lucide-vue-next';
import AlertMessage from '../components/common/feedback/AlertMessage.vue';
import FormField from '../components/common/forms/FormField.vue';
import PasswordInput from '../components/common/forms/PasswordInput.vue';
import { PASSWORD_MIN_LENGTH, validateNewPassword } from '../utils/password';
import PasswordStrength from '../components/common/forms/PasswordStrength.vue';
import { AuthService } from '../services/auth';
import { errorMessage } from '../services/api/request';
import useAuthStore from '../stores/auth';

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const accountId = typeof route.query.id === 'string' ? route.query.id : ''
const token = typeof route.query.token === 'string' ? route.query.token : ''
// le jeton ne reste ni dans la barre d'adresse ni dans l'historique
if (token) router.replace({ name: 'reset-password' })

const password = ref('')
const confirmation = ref('')
const loading = ref(false)
const error = ref('')
const done = ref(false)

async function submit() {
    error.value = validateNewPassword(password.value, confirmation.value)
    if (error.value) return
    loading.value = true
    try {
        await AuthService.resetPassword(accountId, token, password.value)
        // les sessions sont révoquées côté serveur : on oublie aussi celle du navigateur
        authStore.clearSession()
        done.value = true
    } catch (err) {
        error.value = errorMessage(err, 'La réinitialisation a échoué')
    } finally {
        loading.value = false
    }
}
</script>
