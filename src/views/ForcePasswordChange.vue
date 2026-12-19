<template>
    <div class="min-h-screen w-full flex items-center justify-center px-4 py-10">
        <div class="w-full max-w-md bg-white rounded-sm shadow-sm border border-default p-6 sm:p-8 flex flex-col gap-6">
            <div class="flex flex-col items-center text-center gap-3">
                <span class="w-12 h-12 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center">
                    <KeyRound :size="20" />
                </span>
                <h1 class="text-lg font-extrabold text-main">Définissez votre mot de passe</h1>
                <p class="text-xs text-muted leading-relaxed">
                    Votre compte a été créé avec un mot de passe temporaire. Choisissez un mot de passe personnel
                    pour accéder à votre espace LupétoPay.
                </p>
            </div>

            <ChangePasswordForm :require-current="false" submit-label="Enregistrer et continuer" @changed="continueToApp" />

            <button type="button" @click="signOut"
                class="flex items-center justify-center gap-2 text-xs font-semibold text-muted hover:text-error cursor-pointer">
                <LogOut :size="14" />
                Se déconnecter
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { KeyRound, LogOut } from 'lucide-vue-next';
import ChangePasswordForm from '../components/profile/ChangePasswordForm.vue';
import useAuthStore from '../stores/auth';

const router = useRouter()
const authStore = useAuthStore()

function continueToApp() {
    router.replace({ name: authStore.hasWorkspace ? 'dashboard' : 'workspace-config' })
}

async function signOut() {
    await authStore.logout()
    router.replace({ name: 'login' })
}
</script>
