<template>
    <SidePanel :title="secret ? 'Webhook enregistré' : (currentUrl ? 'Modifier le webhook' : 'Configurer le webhook')"
        @close="modal.closeFormModal()">
        <!-- Étape 2 : le secret, à copier maintenant -->
        <div v-if="secret" class="w-full flex flex-col gap-4">
            <div class="flex items-start gap-2 bg-success-soft text-success rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleCheck" :size="14" class="shrink-0 mt-0.5" />
                <span>LupétoPay enverra désormais un message à <b class="break-all">{{ savedUrl }}</b> à la fin de chaque paiement.</span>
            </div>

            <FormField label="Secret de signature" helper="Servez-vous-en côté serveur pour vérifier que chaque message vient bien de LupétoPay. Ne le publiez jamais.">
                <div class="flex items-center gap-2 border border-default rounded-xs px-3 py-2 bg-white">
                    <code class="font-mono text-[11px] break-all flex-1 text-main">{{ secret }}</code>
                    <button type="button" class="shrink-0 text-xs font-semibold text-primary hover:underline cursor-pointer" @click="copy">
                        {{ copied ? 'Copié' : 'Copier' }}
                    </button>
                </div>
            </FormField>

            <p class="text-[11px] text-light leading-relaxed">
                Vous pourrez le relire ou le régénérer à tout moment dans le panneau « Webhook » de l'application.
                Les messages portent l'en-tête <code class="font-mono">LupetoPay-Signature</code> : la méthode de vérification est décrite dans le guide de l'API (section Webhooks).
            </p>
        </div>

        <!-- Étape 1 : l'URL -->
        <form v-else class="w-full flex flex-col gap-5" @submit.prevent="submit">
            <div v-if="error"
                class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <FormField label="URL de réception" required
                :helper="environment === 'PRODUCTION' ? 'Obligatoirement en https, publique et accessible depuis Internet.' : 'En sandbox, http est accepté, mais pas une adresse locale (localhost, 192.168.x.x). Utilisez un tunnel (ngrok…) pour tester depuis votre poste.'">
                <TextInput v-model="url" type="url" icon="Webhook" placeholder="https://monsite.com/webhooks/lupetopay" />
            </FormField>

            <div class="flex flex-col gap-1.5 border border-default rounded-xs px-3 py-2.5 text-[11px] text-muted">
                <span class="font-bold text-main">Événements envoyés</span>
                <span><code class="font-mono">payment.completed</code> : paiement réussi</span>
                <span><code class="font-mono">payment.failed</code> : paiement échoué (avec le motif)</span>
                <span><code class="font-mono">payment.expired</code> : paiement expiré</span>
            </div>
        </form>

        <template #footer>
            <div class="w-full px-20 flex flex-col items-center justify-center gap-2">
                <button v-if="secret" type="button" @click="modal.closeFormModal()"
                    class="flex items-center justify-center w-full text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer hover:opacity-90">
                    Terminer
                </button>
                <template v-else>
                    <button v-if="currentUrl" type="button" :disabled="loading" @click="remove"
                        class="text-xs font-semibold text-error hover:underline cursor-pointer">Supprimer le webhook</button>
                    <button type="button" :disabled="!canSubmit" @click="submit"
                        class="flex items-center justify-center w-full gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                        <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                        <template v-else>{{ currentUrl ? 'Enregistrer' : 'Créer le webhook' }}</template>
                    </button>
                </template>
            </div>
        </template>
    </SidePanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import FormField from '../../forms/FormField.vue';
import TextInput from '../../forms/TextInput.vue';
import SidePanel from '../../wizard/SidePanel.vue';
import LucidIcon from '../../icon/LucidIcon.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import useModalManager from '../../../../stores/useModalManager.ts';
import { MerchantAppService } from '../../../../services/merchant-app';

const props = defineProps<{ appId: string; currentUrl?: string | null; environment?: string }>()

const modal = useModalManager()

const url = ref(props.currentUrl ?? '')
const loading = ref(false)
const error = ref('')
const secret = ref('')
const savedUrl = ref('')
const copied = ref(false)

const canSubmit = computed(() => url.value.trim().length > 0 && url.value.trim() !== (props.currentUrl ?? '') && !loading.value)

async function submit() {
    if (!canSubmit.value) return
    loading.value = true
    error.value = ''
    try {
        const value = url.value.trim()
        await MerchantAppService.updateWebhook(props.appId, value)
        savedUrl.value = value
        secret.value = await MerchantAppService.getWebhookSecret(props.appId)
    } catch (err: any) {
        error.value = err?.message || "Impossible d'enregistrer le webhook"
    } finally {
        loading.value = false
    }
}

async function remove() {
    loading.value = true
    error.value = ''
    try {
        await MerchantAppService.updateWebhook(props.appId, '')
        modal.closeFormModal()
    } catch (err: any) {
        error.value = err?.message || 'Impossible de supprimer le webhook'
    } finally {
        loading.value = false
    }
}

async function copy() {
    try {
        await navigator.clipboard.writeText(secret.value)
        copied.value = true
        setTimeout(() => { copied.value = false }, 1500)
    } catch { /* presse-papiers indisponible : le secret reste affiché */ }
}
</script>
