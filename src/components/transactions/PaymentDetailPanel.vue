<template>
    <SidePanel title="Détail de la transaction" @close="modal.closeFormModal()">
        <div v-if="loading" class="flex items-center justify-center py-16">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
        </div>

        <AlertMessage v-else-if="error">{{ error }}</AlertMessage>

        <div v-else-if="payment" class="flex flex-col gap-5">
            <div class="flex flex-col items-center gap-2 text-center py-2">
                <span class="text-2xl font-extrabold text-main">{{ formatAmount(payment.amount, payment.currency) }}</span>
                <TagComponent :color="PAYMENT_STATUS[payment.status].color">{{ PAYMENT_STATUS[payment.status].label }}</TagComponent>
                <span class="text-[11px] text-light">{{ formatDateTime(payment.created_at) }}</span>
            </div>

            <AlertMessage v-if="payment.failure" tone="warning">
                <span class="flex flex-col gap-0.5">
                    <strong>{{ payment.failure.reason || "Le paiement n'a pas abouti." }}</strong>
                    <span class="text-[11px] opacity-80">
                        Code : {{ payment.failure.code }}<template v-if="payment.failure.operator_reason"> · Opérateur : {{ payment.failure.operator_reason }}</template>
                    </span>
                </span>
            </AlertMessage>

            <div class="grid grid-cols-2 gap-4 bg-[var(--color-background)] border border-default rounded-xs p-3">
                <InfoItem label="Référence marchand" :value="payment.merchant_reference" />
                <InfoItem label="Application" :value="applicationName || '—'" />
                <InfoItem label="Payeur" :value="formatMsisdn(payment.payer.msisdn)" />
                <InfoItem label="Opérateur" :value="payment.operator ? (OPERATOR_LABELS[payment.operator] ?? payment.operator) : '—'" />
                <InfoItem label="Environnement" :value="payment.environment === 'PRODUCTION' ? 'Production' : 'Sandbox'" />
                <InfoItem label="Terminée le" :value="formatDateTime(payment.completed_at)" />
                <InfoItem label="Réf. opérateur" :value="payment.operator_transaction_id ?? '—'" />
                <InfoItem label="Description" :value="payment.description ?? '—'" />
            </div>

            <div class="flex flex-col gap-1.5">
                <span class="text-xs font-bold text-main">Identifiant LupétoPay</span>
                <ReadonlyCopyField :value="payment.id" />
            </div>

            <div class="flex flex-col gap-2">
                <span class="text-xs font-bold text-main">Historique</span>
                <ol class="flex flex-col">
                    <li v-for="(entry, index) in payment.history" :key="index" class="flex gap-3">
                        <div class="flex flex-col items-center">
                            <span class="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                                :class="index === payment.history.length - 1 ? 'bg-primary' : 'bg-[var(--color-border)]'"></span>
                            <span v-if="index < payment.history.length - 1" class="w-px flex-1 bg-[var(--color-border)]"></span>
                        </div>
                        <div class="flex flex-col gap-0.5 pb-3 min-w-0">
                            <span class="text-xs font-bold text-main">{{ PAYMENT_STATUS[entry.to_status].label }}</span>
                            <span class="text-[10px] text-light">
                                {{ formatDateTime(entry.created_at) }} · {{ PAYMENT_SOURCES[entry.source] ?? entry.source }}
                            </span>
                            <span v-if="entry.reason" class="text-[11px] text-muted">{{ entry.reason }}</span>
                        </div>
                    </li>
                </ol>
            </div>

            <div v-if="payment.metadata && Object.keys(payment.metadata).length" class="flex flex-col gap-1.5">
                <span class="text-xs font-bold text-main">Métadonnées</span>
                <pre class="text-[11px] text-main bg-[var(--color-background)] border border-default rounded-xs p-3 overflow-x-auto">{{ JSON.stringify(payment.metadata, null, 2) }}</pre>
            </div>
        </div>
    </SidePanel>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SidePanel from '../common/wizard/SidePanel.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import TagComponent from '../common/tags/TagComponent.vue';
import InfoItem from '../common/info/InfoItem.vue';
import ReadonlyCopyField from '../common/forms/ReadonlyCopyField.vue';
import useModalManager from '../../stores/useModalManager.ts';
import { PaymentDashboardService, type PaymentDetail } from '../../services/payment';
import { errorMessage } from '../../services/api/request';
import { OPERATOR_LABELS, PAYMENT_SOURCES, PAYMENT_STATUS, formatAmount, formatDateTime, formatMsisdn } from '../../utils/payments';

const props = defineProps<{
    workspaceId: string
    paymentId: string
    applicationName?: string
}>()

const modal = useModalManager()

const payment = ref<PaymentDetail | null>(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
    try {
        payment.value = (await PaymentDashboardService.get(props.workspaceId, props.paymentId)).data
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger la transaction')
    } finally {
        loading.value = false
    }
})
</script>
