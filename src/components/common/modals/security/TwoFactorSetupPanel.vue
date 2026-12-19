<template>
    <SidePanel :title="step === 'codes' ? 'Codes de secours' : 'Activer la double authentification'" @close="close">
        <div class="flex flex-col gap-5">
            <AlertMessage v-if="error">{{ error }}</AlertMessage>

            <!-- Étapes -->
            <ol v-if="step !== 'codes'" class="flex flex-col gap-5">
                <li class="flex flex-col gap-3">
                    <h3 class="text-xs font-bold text-main">1. Scannez le QR code</h3>
                    <p class="text-xs text-muted leading-relaxed">
                        Ouvrez Google Authenticator, Microsoft Authenticator, 1Password ou Authy, puis scannez ce code.
                    </p>
                    <div v-if="loading" class="flex justify-center py-8"><ThreeDotsBounceIcon height="2em" class="text-primary" /></div>
                    <div v-else-if="qr" class="flex flex-col items-center gap-3 p-4 rounded-xs border border-default">
                        <img :src="qr" alt="QR code à scanner avec votre application d'authentification" width="176" height="176" />
                        <div class="w-full flex flex-col gap-1">
                            <span class="text-[11px] text-light">Impossible de scanner ? Saisissez cette clé :</span>
                            <div class="flex items-center gap-2">
                                <code class="flex-1 min-w-0 break-all font-mono text-[11px] font-semibold text-main bg-[var(--color-background)] border border-default rounded-xs px-2 py-1.5">{{ secretSpaced }}</code>
                                <button type="button" @click="copySecret" class="p-1.5 text-light hover:text-main cursor-pointer" aria-label="Copier la clé">
                                    <component :is="copied ? Check : Copy" :size="14" />
                                </button>
                            </div>
                        </div>
                    </div>
                </li>
                <li class="flex flex-col gap-3">
                    <h3 class="text-xs font-bold text-main">2. Saisissez le code à 6 chiffres</h3>
                    <form class="flex flex-col gap-3" @submit.prevent="verify">
                        <FormField label="Code de vérification" required>
                            <input v-model="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000 000"
                                class="w-full text-center text-lg tracking-[0.4em] font-mono font-semibold text-main px-3 py-2.5 rounded-xs border border-default focus:border-[var(--color-primary)] outline-none" />
                        </FormField>
                    </form>
                </li>
            </ol>

            <!-- Codes de secours -->
            <template v-else>
                <AlertMessage tone="success">La double authentification est activée sur votre compte.</AlertMessage>
                <p class="text-xs text-muted leading-relaxed">
                    Conservez ces codes dans un endroit sûr (gestionnaire de mots de passe). Si vous perdez votre téléphone,
                    chacun d'eux permet une connexion, <strong class="text-main">une seule fois</strong>. Ils ne seront plus affichés.
                </p>
                <RecoveryCodes :codes="recoveryCodes" />
                <label class="flex items-center gap-2 text-xs font-medium text-main cursor-pointer select-none">
                    <input type="checkbox" v-model="saved" class="accent-[var(--color-primary)]" />
                    J'ai enregistré mes codes de secours
                </label>
            </template>
        </div>

        <template #footer>
            <div class="flex items-center justify-end gap-2">
                <template v-if="step !== 'codes'">
                    <button type="button" @click="close" class="text-xs font-semibold text-muted px-4 py-2.5 rounded-xs border border-default cursor-pointer hover:bg-[var(--color-surface-hover)]">Annuler</button>
                    <button type="button" :disabled="!canVerify" @click="verify"
                        class="flex items-center justify-center gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                        <ThreeDotsBounceIcon v-if="verifying" height="1.5em" /><template v-else>Vérifier et activer</template>
                    </button>
                </template>
                <button v-else type="button" :disabled="!saved" @click="close"
                    class="text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">Terminer</button>
            </div>
        </template>
    </SidePanel>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Check, Copy } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SidePanel from '../../wizard/SidePanel.vue';
import FormField from '../../forms/FormField.vue';
import AlertMessage from '../../feedback/AlertMessage.vue';
import RecoveryCodes from '../../../settings/RecoveryCodes.vue';
import useModalManager from '../../../../stores/useModalManager.ts';
import useSecurityStore from '../../../../stores/security';
import { SecurityService } from '../../../../services/security';
import { errorMessage } from '../../../../services/api/request';
import { copyText } from '../../../../utils/clipboard';

const modal = useModalManager()
const security = useSecurityStore()

const step = ref<'scan' | 'codes'>('scan')
const loading = ref(true)
const verifying = ref(false)
const error = ref('')
const qr = ref('')
const secret = ref('')
const code = ref('')
const recoveryCodes = ref<string[]>([])
const saved = ref(false)
const copied = ref(false)

const secretSpaced = computed(() => secret.value.replace(/(.{4})/g, '$1 ').trim())
const canVerify = computed(() => code.value.replace(/\s/g, '').length === 6 && !verifying.value && !loading.value)

onMounted(async () => {
    try {
        const { data } = await SecurityService.startTwoFactorSetup()
        secret.value = data.secret
        // chargé à la demande : la page Sécurité reste utilisable même si ce module est indisponible
        const QRCode = (await import('qrcode')).default
        qr.value = await QRCode.toDataURL(data.otpauth_url, { width: 176, margin: 1 })
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de démarrer la configuration')
    } finally {
        loading.value = false
    }
})

async function copySecret() {
    copied.value = await copyText(secret.value)
    if (copied.value) setTimeout(() => (copied.value = false), 2000)
}

async function verify() {
    if (!canVerify.value) return
    verifying.value = true
    error.value = ''
    try {
        const { data } = await SecurityService.enableTwoFactor(code.value.replace(/\s/g, ''))
        recoveryCodes.value = data.recovery_codes
        step.value = 'codes'
        await security.load()
    } catch (err) {
        error.value = errorMessage(err, 'Code invalide')
        code.value = ''
    } finally {
        verifying.value = false
    }
}

function close() {
    modal.closeFormModal()
}
</script>
