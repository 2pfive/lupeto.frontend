<template>
    <AuthShell>
        <div class="w-full max-w-lg 2xl:max-w-xl flex flex-col gap-6">
            <RouterLink :to="{ name: 'login' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary w-fit">
                <ArrowLeft :size="14" />
                Retour à la connexion
            </RouterLink>

            <div class="flex flex-col gap-1">
                <h2 class="text-xl font-extrabold text-main">Mot de passe oublié ?</h2>
                <p class="text-xs text-light font-medium">Saisissez l'adresse e-mail de votre compte : nous vous enverrons un lien de réinitialisation.</p>
            </div>

            <AlertMessage v-if="message" tone="success">
                {{ message }} Il reste valable 30 minutes. Pensez à vérifier vos courriers indésirables.
            </AlertMessage>
            <form v-else class="flex flex-col gap-4" @submit.prevent="submit">
                <AlertMessage v-if="error">{{ error }}</AlertMessage>
                <FormField label="Adresse e-mail" required>
                    <TextInput v-model="email" type="email" icon="Mail" placeholder="Entrez votre adresse e-mail" />
                </FormField>
                <button type="submit" :disabled="loading || !email"
                    class="bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>
                        Recevoir le lien
                        <ArrowRight :size="14" />
                    </template>
                </button>
            </form>
        </div>
    </AuthShell>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import AuthShell from '../components/auth/AuthShell.vue';
import { ArrowLeft, ArrowRight } from 'lucide-vue-next';
import AlertMessage from '../components/common/feedback/AlertMessage.vue';
import FormField from '../components/common/forms/FormField.vue';
import TextInput from '../components/common/forms/TextInput.vue';
import { AuthService } from '../services/auth';
import { errorMessage } from '../services/api/request';

const route = useRoute()
// pré-rempli avec l'adresse déjà saisie sur la page de connexion
const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
const loading = ref(false)
const error = ref('')
const message = ref('')

async function submit() {
    loading.value = true
    error.value = ''
    try {
        message.value = (await AuthService.forgotPassword(email.value.trim())).message
    } catch (err) {
        error.value = errorMessage(err, "Impossible d'envoyer le lien de réinitialisation")
    } finally {
        loading.value = false
    }
}
</script>
