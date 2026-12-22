<template>
    <span class="mk-mono inline-flex items-center gap-1.5 rounded-[4px] px-1.5 py-[2px] text-[11px] font-[600] tracking-[0.01em] transition-colors duration-300"
        :class="TONES[status]">
        <span class="h-1.5 w-1.5 rounded-full bg-current" :class="status === 'PROCESSING' ? 'animate-pulse' : ''"></span>{{ status }}
    </span>
</template>

<script setup lang="ts">
import type { PaymentStatus } from '../types'
defineProps<{ status: PaymentStatus }>()

// Statuts réels du payment-service
const TONES: Record<PaymentStatus, string> = {
    PENDING: 'bg-[#f1f0f7] text-[#6d6a8f]',
    PROCESSING: 'bg-[#eef3ff] text-[#2f5fd0]',
    SUCCESSFUL: 'bg-[#e8f7ee] text-[#16803c]',
    FAILED: 'bg-[#fdecec] text-[#c42b2b]',
    EXPIRED: 'bg-[#fff3e6] text-[#b45a09]',
}
</script>
