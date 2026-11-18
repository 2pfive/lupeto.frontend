<template>
    <ol v-if="histories.length" class="flex flex-col">
        <li v-for="(entry, index) in histories" :key="entry.id" class="flex gap-3">
            <div class="flex flex-col items-center">
                <span class="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                    :class="index === 0 ? 'bg-primary' : 'bg-[var(--color-border)]'"></span>
                <span v-if="index < histories.length - 1" class="w-px flex-1 bg-[var(--color-border)]"></span>
            </div>
            <div class="flex flex-col gap-0.5 pb-4 min-w-0">
                <span class="text-xs font-bold text-main">{{ DEMANDE_ACTIONS[entry.action] ?? entry.action }}</span>
                <span class="text-[10px] text-light">
                    {{ formatDate(entry.created_at, true) }} · statut : {{ DEMANDE_STATUS[entry.new_status]?.label ?? entry.new_status }}
                </span>
                <p v-if="entry.comment" class="text-[11px] text-muted bg-[var(--color-background)] rounded-xs px-2 py-1.5 mt-1">
                    {{ entry.comment }}
                </p>
            </div>
        </li>
    </ol>
    <span v-else class="text-light text-xs font-semibold text-center py-4">
        Aucun événement pour le moment. L'équipe LupétoPay examinera votre dossier après soumission des pièces.
    </span>
</template>

<script setup lang="ts">
import type { DemandeHistory } from '../../services/partner';
import { DEMANDE_ACTIONS, DEMANDE_STATUS, formatDate } from '../../utils/kyc';

defineProps<{
    histories: DemandeHistory[]
}>()
</script>
