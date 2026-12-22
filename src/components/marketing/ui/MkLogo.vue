<template>
    <!-- Symbole LupétoPay (téléphone, flèche de paiement et retour) redessiné en vecteur d'après public/icons/lupeto.PNG -->
    <span class="inline-flex items-center gap-[7px] leading-none" :aria-label="'LupétoPay'">
        <svg :width="size * 1.22" :height="size" viewBox="0 0 44 36" aria-hidden="true" class="shrink-0">
            <defs>
                <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#9b2cff" />
                    <stop offset="0.55" stop-color="#5420ea" />
                    <stop offset="1" stop-color="#2f6bff" />
                </linearGradient>
            </defs>
            <g fill="none" :stroke="`url(#${gid})`" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 13h6M1 18h7M2 23h6" />
                <rect x="11" y="2" width="15" height="32" rx="4.5" transform="skewX(-5) translate(2 0)" />
                <path d="M18.5 27V9.5M14.5 13.5l4-4.5 4 4.5" />
                <path d="M30 13.5h6.5a5.5 5.5 0 0 1 0 11H30.5M33 10.5l-3 3 3 3" />
            </g>
        </svg>
        <span class="font-[750] tracking-[-0.035em]" :style="{ fontSize: `${size * 0.72}px` }"
            :class="dark ? 'text-white' : 'text-[var(--mk-ink)]'">Lupéto<span class="text-[#7a2cff]"
                :class="dark ? '!text-[#b18cff]' : ''">Pay</span></span>
    </span>
</template>

<script setup lang="ts">
import { useId } from 'vue'
withDefaults(defineProps<{ size?: number, dark?: boolean }>(), { size: 28, dark: false })
const gid = `mk-logo-${useId()}`
</script>
