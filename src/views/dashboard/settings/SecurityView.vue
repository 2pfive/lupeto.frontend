<template>
    <div class="flex flex-col gap-10">
        <AlertMessage v-if="store.error">{{ store.error }}</AlertMessage>

        <div v-if="store.loading && !overview" class="flex justify-center py-16">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
        </div>

        <template v-else-if="overview">
            <!-- Mot de passe -->
            <SettingsSection title="Mot de passe"
                description="Choisissez un mot de passe unique que vous n'utilisez sur aucun autre service.">
                <div v-if="authStore.user?.has_password !== false" class="max-w-md">
                    <ChangePasswordForm />
                </div>
                <AlertMessage v-else tone="info">
                    Votre compte utilise la connexion Google : aucun mot de passe LupétoPay ne lui est associé.
                    La sécurité de votre accès est gérée par votre compte Google.
                </AlertMessage>
            </SettingsSection>

            <!-- Double authentification -->
            <SettingsSection title="Double authentification (2FA)"
                description="Ajoutez une seconde étape à la connexion : un code temporaire généré par votre application d'authentification.">
                <div class="border border-default rounded-xs px-4">
                    <SettingRow :icon="Smartphone" label="Application d'authentification"
                        :description="twoFactor.enabled
                            ? `Activée le ${formatDate(twoFactor.enabled_at)}. Un code est demandé à chaque connexion par mot de passe.`
                            : 'Protégez votre compte même si votre mot de passe est compromis.'">
                        <template #badge>
                            <TagComponent :color="twoFactor.enabled ? 'success' : 'neutral'">{{ twoFactor.enabled ? 'Activée' : 'Désactivée' }}</TagComponent>
                        </template>
                        <button v-if="!twoFactor.enabled" type="button" @click="openSetup"
                            class="text-xs font-semibold text-white bg-primary rounded-xs px-3 py-2 cursor-pointer hover:opacity-90">Activer</button>
                        <button v-else type="button" @click="openConfirm('disable')"
                            class="text-xs font-semibold text-error border border-default rounded-xs px-3 py-2 cursor-pointer hover:bg-error-soft">Désactiver</button>
                    </SettingRow>

                    <SettingRow v-if="twoFactor.enabled" :icon="KeyRound" label="Codes de secours"
                        :description="`${twoFactor.recovery_codes_remaining} code(s) restant(s). Utilisez-en un si vous n'avez plus accès à votre téléphone.`">
                        <template #badge>
                            <TagComponent v-if="twoFactor.recovery_codes_remaining <= 2" color="warning">Presque épuisés</TagComponent>
                        </template>
                        <button type="button" @click="openConfirm('regenerate')"
                            class="text-xs font-semibold text-main border border-default rounded-xs px-3 py-2 cursor-pointer hover:bg-[var(--color-surface-hover)]">Régénérer</button>
                    </SettingRow>
                </div>
                <AlertMessage v-if="!twoFactor.has_password" tone="info">
                    Votre compte utilise la connexion Google : la 2FA s'applique à la connexion par mot de passe.
                    Votre compte Google dispose de ses propres protections.
                </AlertMessage>
            </SettingsSection>

            <!-- Sessions -->
            <SettingsSection title="Sessions actives"
                description="Appareils connectés à votre compte. Fermez ceux que vous ne reconnaissez pas.">
                <template #actions>
                    <button v-if="otherSessions.length" type="button" :disabled="revokingAll" @click="revokeOthers"
                        class="text-xs font-semibold text-error border border-default rounded-xs px-3 py-2 cursor-pointer hover:bg-error-soft disabled:opacity-50">
                        Fermer les autres sessions
                    </button>
                </template>
                <AlertMessage v-if="sessionError">{{ sessionError }}</AlertMessage>
                <ul class="border border-default rounded-xs px-4" aria-label="Sessions actives">
                    <li v-for="session in overview.sessions" :key="session.id">
                        <SettingRow :icon="describeDevice(session.user_agent).mobile ? Smartphone : Laptop"
                            :label="deviceTitle(session.user_agent)"
                            :description="`${session.ip_address || 'IP inconnue'} · dernière activité ${formatDate(session.last_active_at, true)}`">
                            <template #badge><TagComponent v-if="session.current" color="primary">Cette session</TagComponent></template>
                            <button v-if="!session.current" type="button" :disabled="revokingId === session.id" @click="revoke(session.id)"
                                class="text-xs font-semibold text-muted hover:text-error px-2 py-1.5 rounded-xs cursor-pointer disabled:opacity-50">Fermer</button>
                        </SettingRow>
                    </li>
                    <li v-if="!overview.sessions.length" class="py-6 text-center text-xs text-light font-semibold">Aucune session active.</li>
                </ul>
            </SettingsSection>
        </template>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { KeyRound, Laptop, Smartphone } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SettingsSection from '../../../components/settings/SettingsSection.vue';
import SettingRow from '../../../components/settings/SettingRow.vue';
import AlertMessage from '../../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../../components/common/tags/TagComponent.vue';
import TwoFactorSetupPanel from '../../../components/common/modals/security/TwoFactorSetupPanel.vue';
import TwoFactorConfirmPanel from '../../../components/common/modals/security/TwoFactorConfirmPanel.vue';
import ChangePasswordForm from '../../../components/profile/ChangePasswordForm.vue';
import useAuthStore from '../../../stores/auth';
import useSecurityStore from '../../../stores/security';
import useModalManager from '../../../stores/useModalManager.ts';
import { SecurityService } from '../../../services/security';
import { errorMessage } from '../../../services/api/request';
import { describeDevice } from '../../../utils/userAgent';
import { formatDate } from '../../../utils/kyc';

const authStore = useAuthStore()
const store = useSecurityStore()
const modal = useModalManager()

const overview = computed(() => store.overview)
const twoFactor = computed(() => store.overview!.two_factor)
const otherSessions = computed(() => overview.value?.sessions.filter((s) => !s.current) ?? [])

const sessionError = ref('')
const revokingId = ref('')
const revokingAll = ref(false)

function deviceTitle(userAgent: string | null) {
    const { browser, os } = describeDevice(userAgent)
    return os ? `${browser} sur ${os}` : browser
}

function openSetup() {
    modal.openFormModal(TwoFactorSetupPanel)
}

function openConfirm(mode: 'disable' | 'regenerate') {
    modal.openFormModal(TwoFactorConfirmPanel, { mode, hasPassword: twoFactor.value.has_password })
}

async function revoke(id: string) {
    revokingId.value = id
    sessionError.value = ''
    try {
        await SecurityService.revokeSession(id)
        await store.load()
    } catch (err) {
        sessionError.value = errorMessage(err, 'Impossible de fermer la session')
    } finally {
        revokingId.value = ''
    }
}

async function revokeOthers() {
    revokingAll.value = true
    sessionError.value = ''
    try {
        await SecurityService.revokeOtherSessions()
        await store.load()
    } catch (err) {
        sessionError.value = errorMessage(err, 'Impossible de fermer les sessions')
    } finally {
        revokingAll.value = false
    }
}

onMounted(() => store.load())
</script>
