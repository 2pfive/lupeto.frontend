<template>
    <!-- Symbole LupétoPay : un ruban continu qui forme L puis P (source : identite-visuelle/icone-a-ruban-lp-couleur.svg) -->
    <span class="inline-flex items-center gap-[7px] leading-none" :aria-label="'LupétoPay'">
        <svg :width="size * 1.08" :height="size" viewBox="11 14 78 72" aria-hidden="true" class="shrink-0">
            <defs>
                <linearGradient :id="gid" gradientUnits="userSpaceOnUse" x1="14" y1="20" x2="88" y2="66">
                    <stop offset="0" stop-color="#9b2cff" />
                    <stop offset="0.5" stop-color="#5420ea" />
                    <stop offset="1" stop-color="#2f6bff" />
                </linearGradient>
                <linearGradient :id="`${gid}-fold`" gradientUnits="userSpaceOnUse" x1="54" y1="0" x2="72" y2="0">
                    <stop offset="0" stop-color="#1b0f6b" stop-opacity="0.55" />
                    <stop offset="1" stop-color="#1b0f6b" stop-opacity="0" />
                </linearGradient>
            </defs>
            <g transform="translate(-2.5 1)">
                <path d="M20 20V63a15 15 0 0 0 30 0V38.5a17.5 17.5 0 1 1 17.5 17.5H50" fill="none"
                    :stroke="dark && !violet ? '#fff' : `url(#${gid})`" stroke-width="13" stroke-linecap="round"
                    stroke-linejoin="round" />
                <path v-if="!dark || violet" d="M56.5 49.5H72V62.5H56.5Z" :fill="`url(#${gid}-fold)`" />
            </g>
        </svg>
        <span class="font-[750] tracking-[-0.035em]" :style="{ fontSize: `${size * 0.72}px` }"
            :class="dark ? 'text-white' : 'text-[var(--mk-ink)]'">Lupéto<span class="text-[#7a2cff]"
                :class="dark ? '!text-[#b18cff]' : ''">Pay</span></span>
    </span>
</template>

<script setup lang="ts">
import { useId } from 'vue'
// dark : texte clair et symbole blanc, pour un fond sombre ; violet : garde le symbole en couleur sur ce fond
withDefaults(defineProps<{ size?: number, dark?: boolean, violet?: boolean }>(), { size: 28, dark: false, violet: false })
const gid = `mk-logo-${useId()}`
</script>
