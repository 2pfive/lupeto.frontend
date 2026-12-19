<template>
    <!-- Verticale sur mobile, horizontale à partir de md -->
    <ol class="flex flex-col md:flex-row md:items-start" aria-label="Étapes de vérification KYC">
        <li v-for="(step, index) in steps" :key="step.value"
            class="relative flex md:flex-1 md:flex-col md:items-center gap-3 md:gap-2.5 pb-6 last:pb-0 md:pb-0">
            <!-- Trait vers l'étape suivante : rempli si l'étape est franchie -->
            <span v-if="index < steps.length - 1" aria-hidden="true"
                class="absolute rounded-full transition-colors
                       left-[15px] top-9 bottom-1 w-0.5
                       md:left-[calc(50%+22px)] md:right-[calc(-50%+22px)] md:top-[15px] md:bottom-auto md:w-auto md:h-0.5"
                :class="index < currentIndex ? 'bg-success' : 'bg-[var(--color-border)]'"></span>

            <span class="relative z-10 w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                :class="STATE_STYLES[step.state].dot">
                <Check v-if="step.state === 'done'" :size="15" :stroke-width="3" />
                <X v-else-if="step.state === 'rejected'" :size="15" :stroke-width="3" />
                <TriangleAlert v-else-if="step.state === 'action'" :size="14" :stroke-width="2.5" />
                <template v-else>{{ index + 1 }}</template>
                <span v-if="step.state === 'current'"
                    class="absolute inset-0 rounded-full ring-4 ring-[var(--color-primary-soft)]"></span>
            </span>

            <div class="flex flex-col gap-0.5 min-w-0 md:items-center md:text-center md:px-2">
                <span class="text-xs font-bold" :class="step.state === 'upcoming' ? 'text-light' : 'text-main'">
                    {{ step.label }}
                </span>
                <span class="text-[10px] font-semibold" :class="STATE_STYLES[step.state].text">
                    {{ STATE_STYLES[step.state].label }}
                </span>
                <span class="text-[11px] text-muted leading-snug md:max-w-44">{{ step.description }}</span>
            </div>
        </li>
    </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Check, TriangleAlert, X } from 'lucide-vue-next';
import type { KycStatus } from '../../services/partner';
import { KYC_STEPS } from '../../utils/kyc';

type StepState = 'done' | 'current' | 'action' | 'rejected' | 'upcoming'

const props = defineProps<{
    /** Index de l'étape en cours (KYC_STEPS.length = toutes franchies). */
    currentIndex: number
    status: KycStatus
}>()

const STATE_STYLES: Record<StepState, { dot: string; text: string; label: string }> = {
    done: { dot: 'bg-success text-white', text: 'text-[var(--color-success-strong)]', label: 'Terminé' },
    current: { dot: 'bg-primary text-white', text: 'text-primary', label: 'En cours' },
    action: { dot: 'bg-warning text-white', text: 'text-[var(--color-warning-strong)]', label: 'Action requise' },
    rejected: { dot: 'bg-error text-white', text: 'text-error', label: 'Rejeté' },
    upcoming: { dot: 'bg-white border-2 border-[var(--color-border)] text-light', text: 'text-light', label: 'À venir' },
}

const steps = computed(() => KYC_STEPS.map((step, index) => {
    let state: StepState = 'upcoming'
    if (index < props.currentIndex) state = 'done'
    else if (index === props.currentIndex) {
        // l'étape en cours reflète l'état global du dossier
        state = props.status === 'REJECTED' ? 'rejected' : props.status === 'ACTION_REQUIRED' ? 'action' : 'current'
    }
    return { ...step, state }
}))
</script>
