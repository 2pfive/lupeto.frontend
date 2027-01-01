<template>
    <div class="min-h-screen w-full flex items-center justify-center px-4 py-10">
        <div class="w-full max-w-lg bg-white rounded-sm shadow-sm border border-default p-6 sm:p-8 flex flex-col gap-6">
            <div class="flex items-center gap-2.5">
                <img src="/favicon.svg" class="w-7 h-7 shrink-0" alt="" />
                <span class="font-extrabold text-main">LupétoPay</span>
            </div>

            <div v-if="state === 'loading'" class="flex flex-col items-center gap-3 py-10">
                <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
                <span class="text-xs font-semibold text-muted">Vérification de l'invitation…</span>
            </div>

            <ResultBlock v-else-if="state === 'invalid'" :icon="LinkIcon" tone="error" title="Lien d'invitation invalide"
                :message="loadError" />

            <ResultBlock v-else-if="state === 'closed' && preview" :icon="MailX" tone="neutral"
                :title="CLOSED_TITLES[preview.status] ?? 'Invitation indisponible'"
                message="Demandez à un membre du workspace de vous envoyer une nouvelle invitation." />

            <ResultBlock v-else-if="state === 'accepted' && acceptResult" :icon="PartyPopper" tone="success"
                :title="`Bienvenue dans ${acceptResult.workspace.name} !`"
                :message="acceptResult.account_created
                    ? 'Votre compte a été créé. Connectez-vous avec votre email et le mot de passe choisi.'
                    : 'Vous faites désormais partie du workspace. Connectez-vous pour y accéder.'">
                <button type="button" @click="goToLogin" class="btn-primary">Se connecter</button>
            </ResultBlock>

            <ResultBlock v-else-if="state === 'declined'" :icon="MailX" tone="neutral" title="Invitation refusée"
                message="Vous avez refusé l'invitation. Vous pouvez fermer cette page." />

            <template v-else-if="state === 'pending' && preview">
                <div class="flex flex-col gap-1.5">
                    <h1 class="text-lg font-extrabold text-main">Rejoindre « {{ preview.workspace.name }} »</h1>
                    <p class="text-xs text-muted leading-relaxed">
                        <strong class="text-main">{{ preview.inviter.firstname }} {{ preview.inviter.lastname }}</strong>
                        vous invite à rejoindre son workspace LupétoPay en tant que
                        <strong class="text-main">{{ roleLabel(preview.role.name) }}</strong>.
                    </p>
                </div>

                <div class="grid grid-cols-2 gap-3 bg-[var(--color-background)] border border-default rounded-xs p-3">
                    <InfoItem label="Invitation pour" :value="preview.email" />
                    <InfoItem label="Valable jusqu'au" :value="expiresLabel" />
                </div>

                <AlertMessage v-if="actionError">{{ actionError }}</AlertMessage>

                <form v-if="!preview.account_exists" class="flex flex-col gap-4" @submit.prevent="accept">
                    <span class="text-xs font-bold text-main">Créez votre compte pour accepter</span>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label="Prénom" required>
                            <TextInput v-model="form.firstname" icon="User" placeholder="Jane" />
                        </FormField>
                        <FormField label="Nom" required>
                            <TextInput v-model="form.lastname" icon="User" placeholder="Doe" />
                        </FormField>
                    </div>
                    <FormField label="Téléphone" required>
                        <TextInput v-model="form.telephone" type="tel" icon="Smartphone" placeholder="+242 06 000 00 00" />
                    </FormField>
                    <FormField label="Mot de passe" required
                        :helper="`Au moins 8 caractères, dont une lettre et un chiffre.`">
                        <PasswordInput v-model="form.password" autocomplete="new-password" />
                    </FormField>
                    <FormField label="Confirmer le mot de passe" required>
                        <PasswordInput v-model="form.confirmation" autocomplete="new-password" />
                    </FormField>
                </form>
                <AlertMessage v-else tone="info">
                    Un compte existe déjà pour {{ preview.email }}. Après acceptation, connectez-vous avec vos
                    identifiants habituels.
                </AlertMessage>

                <div class="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                    <button type="button" :disabled="busy !== null" @click="decline"
                        class="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted border border-default rounded-xs px-4 py-2.5 cursor-pointer hover:text-error disabled:opacity-40 disabled:cursor-not-allowed">
                        <ThreeDotsBounceIcon v-if="busy === 'decline'" height="1.5em" />
                        <template v-else>Refuser</template>
                    </button>
                    <button type="button" :disabled="!canAccept" @click="accept" class="btn-primary sm:min-w-44">
                        <ThreeDotsBounceIcon v-if="busy === 'accept'" height="1.5em" />
                        <template v-else>Accepter l'invitation</template>
                    </button>
                </div>
            </template>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Link as LinkIcon, MailX, PartyPopper } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import FormField from '../components/common/forms/FormField.vue';
import TextInput from '../components/common/forms/TextInput.vue';
import PasswordInput from '../components/common/forms/PasswordInput.vue';
import AlertMessage from '../components/common/feedback/AlertMessage.vue';
import InfoItem from '../components/common/info/InfoItem.vue';
import ResultBlock from '../components/common/feedback/ResultBlock.vue';
import { InvitationService, type AcceptInvitationResult, type InvitationPreview } from '../services/invitation';
import { errorMessage } from '../services/api/request';
import { roleLabel } from '../utils/roles';
import { validateNewPassword } from '../utils/password';

type PageState = 'loading' | 'invalid' | 'closed' | 'pending' | 'accepted' | 'declined'

const CLOSED_TITLES: Record<string, string> = {
    ACCEPTED: 'Invitation déjà acceptée',
    DECLINED: 'Invitation refusée',
    EXPIRED: 'Invitation expirée',
    CANCELLED: 'Invitation annulée',
}

const route = useRoute()
const router = useRouter()

const token = typeof route.query.token === 'string' ? route.query.token : ''

const state = ref<PageState>('loading')
const preview = ref<InvitationPreview | null>(null)
const acceptResult = ref<AcceptInvitationResult | null>(null)
const loadError = ref('')
const actionError = ref('')
const busy = ref<'accept' | 'decline' | null>(null)

const form = reactive({ firstname: '', lastname: '', telephone: '', password: '', confirmation: '' })

const expiresLabel = computed(() =>
    preview.value
        ? new Date(preview.value.expires_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
        : ''
)

const canAccept = computed(() => {
    if (busy.value || !preview.value) return false
    if (preview.value.account_exists) return true
    return !!(form.firstname.trim() && form.lastname.trim() && form.telephone.trim() && form.password && form.confirmation)
})

async function load() {
    if (!token) {
        loadError.value = "Ce lien ne contient pas de jeton d'invitation. Utilisez le lien reçu par email."
        state.value = 'invalid'
        return
    }
    try {
        const response = await InvitationService.preview(token)
        preview.value = response.data
        state.value = response.data.status === 'PENDING' ? 'pending' : 'closed'
    } catch (err) {
        loadError.value = errorMessage(err, "Cette invitation est introuvable.")
        state.value = 'invalid'
    }
}

async function accept() {
    if (!canAccept.value || !preview.value) return
    actionError.value = ''

    if (!preview.value.account_exists) {
        if (form.firstname.trim().length < 2 || form.lastname.trim().length < 2) {
            actionError.value = 'Le prénom et le nom doivent contenir au moins 2 caractères.'
            return
        }
        const passwordError = form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)
            ? 'Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre.'
            : validateNewPassword(form.password, form.confirmation)
        if (passwordError) {
            actionError.value = passwordError
            return
        }
    }

    busy.value = 'accept'
    try {
        const payload = preview.value.account_exists ? {} : {
            firstname: form.firstname.trim(),
            lastname: form.lastname.trim(),
            telephone: form.telephone.trim(),
            password: form.password,
        }
        const response = await InvitationService.accept(token, payload)
        acceptResult.value = response.data
        state.value = 'accepted'
    } catch (err) {
        actionError.value = errorMessage(err, "L'acceptation de l'invitation a échoué.")
    } finally {
        busy.value = null
    }
}

async function decline() {
    if (busy.value) return
    actionError.value = ''
    busy.value = 'decline'
    try {
        await InvitationService.decline(token)
        state.value = 'declined'
    } catch (err) {
        actionError.value = errorMessage(err, "Le refus de l'invitation a échoué.")
    } finally {
        busy.value = null
    }
}

function goToLogin() {
    router.push({ name: 'login', query: { email: acceptResult.value?.email } })
}

onMounted(load)
</script>

<style scoped>
.btn-primary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: white;
    background: var(--color-primary);
    border-radius: 0.125rem;
    padding: 0.625rem 1rem;
    cursor: pointer;
    transition: opacity 0.15s;
}

.btn-primary:hover {
    opacity: 0.9;
}

.btn-primary:disabled {
    opacity: 0.4;
    cursor: not-allowed;
}
</style>
