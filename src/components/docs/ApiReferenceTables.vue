<template>
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <DetailPanel title="Statuts d'un paiement">
            <div class="flex flex-col divide-y divide-[var(--color-border-light)]">
                <div v-for="row in statuses" :key="row.status" class="flex items-start gap-3 py-2.5">
                    <div class="w-28 shrink-0 flex flex-col gap-1">
                        <span class="font-mono text-[11px] font-bold text-main">{{ row.status }}</span>
                        <TagComponent :color="PAYMENT_STATUS[row.status].color">
                            {{ row.final ? 'Statut final' : 'En cours' }}
                        </TagComponent>
                    </div>
                    <span class="text-[11px] text-muted leading-relaxed">{{ row.description }}</span>
                </div>
            </div>
            <AlertMessage tone="warning">
                Ne livrez jamais une commande avant le statut SUCCESSFUL.
            </AlertMessage>
        </DetailPanel>

        <DetailPanel title="Tester en sandbox">
            <p class="text-[11px] text-muted leading-relaxed">
                Avec une clé <code class="font-mono text-primary">LPSDX-…</code>, aucun argent ne circule. Le paiement
                évolue seul vers son statut final, en général en moins de 30 secondes.
            </p>
            <div class="border border-default rounded-xs divide-y divide-[var(--color-border-light)]">
                <div v-for="number in SANDBOX_NUMBERS" :key="number.msisdn" class="flex items-center justify-between gap-3 px-3 py-2 text-[11px]">
                    <span class="font-mono font-bold text-main">{{ number.msisdn }}</span>
                    <span class="text-muted">{{ number.result }}</span>
                </div>
            </div>
        </DetailPanel>

        <div class="xl:col-span-2">
            <DetailPanel title="Codes d'erreur">
                <p class="text-[11px] text-muted">
                    Toute erreur renvoie <code class="font-mono text-primary">{ "success": false, "message", "code" }</code>.
                    Le champ <code class="font-mono text-primary">code</code> est stable : utilisez-le dans votre code.
                </p>
                <div class="border border-default rounded-xs divide-y divide-[var(--color-border-light)]">
                    <div v-for="error in API_ERRORS" :key="error.code" class="flex items-start gap-3 px-3 py-2 text-[11px]">
                        <span class="w-9 shrink-0 font-bold text-main">{{ error.http }}</span>
                        <span class="w-56 shrink-0 font-mono font-bold text-primary break-all">{{ error.code }}</span>
                        <span class="text-muted">{{ error.description }}</span>
                    </div>
                </div>
            </DetailPanel>
        </div>
    </div>
</template>

<script setup lang="ts">
import DetailPanel from '../common/appDetails/DetailPanel.vue';
import AlertMessage from '../common/feedback/AlertMessage.vue';
import TagComponent from '../common/tags/TagComponent.vue';
import { API_ERRORS, SANDBOX_NUMBERS } from '../../data/apiDocs';
import { PAYMENT_STATUS } from '../../utils/payments';
import type { PaymentStatus } from '../../services/payment';

const statuses: { status: PaymentStatus; final: boolean; description: string }[] = [
    { status: 'PENDING', final: false, description: "Enregistré, pas encore transmis à l'opérateur (retransmis automatiquement)." },
    { status: 'PROCESSING', final: false, description: 'Transmis : en attente de la validation du payeur sur son téléphone.' },
    { status: 'SUCCESSFUL', final: true, description: "Paiement confirmé par l'opérateur." },
    { status: 'FAILED', final: true, description: 'Refusé ou impossible. Le motif est dans failure.code.' },
    { status: 'EXPIRED', final: true, description: "Aucune réponse finale de l'opérateur dans les 30 minutes." },
]
</script>
