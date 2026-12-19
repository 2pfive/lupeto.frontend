<template>
    <SidePanel :title="newCodes.length ? 'Nouveaux codes de secours' : title" @close="close">
        <div class="flex flex-col gap-5">
            <AlertMessage v-if="error">{{ error }}</AlertMessage>

            <template v-if="!newCodes.length">
                <AlertMessage :tone="mode === 'disable' ? 'warning' : 'info'">{{ notice }}</AlertMessage>
                <form class="flex flex-col gap-4" @submit.prevent="submit">
                    <FormField v-if="hasPassword" label="Mot de passe" required>
                        <PasswordInput v-model="password" />
                    </FormField>
                    <FormField label="Code de vérification" required helper="Code à 6 chiffres de votre application, ou un code de secours.">
                        <TextInput v-model="code" icon="KeyRound" placeholder="000000" />
                    </FormField>
                </form>
            </template>

            <template v-else>
                <p class="text-xs text-muted leading-relaxed">
                    Vos anciens codes ne fonctionnent plus. Conservez ces nouveaux codes : ils ne seront plus affichés.
                </p>
                <RecoveryCodes :codes="newCodes" />
            </template>
        </div>

        <template #footer>
            <div class="flex items-center justify-end gap-2">
                <button type="button" @click="close" class="text-xs font-semibold text-muted px-4 py-2.5 rounded-xs border border-default cursor-pointer hover:bg-[var(--color-surface-hover)]">
                    {{ newCodes.length ? 'Fermer' : 'Annuler' }}
                </button>
                <button v-if="!newCodes.length" type="button" :disabled="!canSubmit" @click="submit"
                    class="flex items-center justify-center gap-1.5 text-xs font-semibold text-white rounded-xs px-4 py-2.5 cursor-pointer hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                    :class="mode === 'disable' ? 'bg-error' : 'bg-primary'">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>{{ mode === 'disable' ? 'Désactiver la 2FA' : 'Générer de nouveaux codes' }}</template>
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
import PasswordInput from '../../forms/PasswordInput.vue';
import AlertMessage from '../../feedback/AlertMessage.vue';
import RecoveryCodes from '../../../settings/RecoveryCodes.vue';
import useModalManager from '../../../../stores/useModalManager.ts';
import useSecurityStore from '../../../../stores/security';
import { SecurityService } from '../../../../services/security';
import { errorMessage } from '../../../../services/api/request';

const props = defineProps<{ mode: 'disable' | 'regenerate'; hasPassword: boolean }>()

const modal = useModalManager()
const security = useSecurityStore()

const password = ref('')
const code = ref('')
const loading = ref(false)
const error = ref('')
const newCodes = ref<string[]>([])

const title = computed(() => (props.mode === 'disable' ? 'Désactiver la double authentification' : 'Régénérer les codes de secours'))
const notice = computed(() => props.mode === 'disable'
    ? 'Votre compte sera protégé uniquement par votre mot de passe. Confirmez votre identité pour continuer.'
    : 'Les codes actuels seront invalidés. Confirmez votre identité pour en générer de nouveaux.')
const canSubmit = computed(() => code.value.trim().length >= 6 && (!props.hasPassword || password.value.length > 0) && !loading.value)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        if (props.mode === 'disable') {
            await SecurityService.disableTwoFactor(password.value, code.value.trim())
            await security.load()
            close()
        } else {
            newCodes.value = (await SecurityService.regenerateRecoveryCodes(password.value, code.value.trim())).data.recovery_codes
            await security.load()
        }
    } catch (err) {
        error.value = errorMessage(err, 'La vérification a échoué')
    } finally {
        loading.value = false
    }
}

function close() {
    modal.closeFormModal()
}
</script>
