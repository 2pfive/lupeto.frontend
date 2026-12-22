<template>
    <!-- Bande « logos » de la référence : ici les moyens de paiement, pays et devises réellement configurables -->
    <section class="relative border-y border-[var(--mk-border-soft)] bg-white/70 backdrop-blur-[2px]" aria-label="Couverture">
        <div class="mk-container">
            <ul class="mk-strip flex h-[72px] items-center gap-10 overflow-x-auto lg:justify-between lg:gap-4 lg:overflow-visible">
                <li class="flex shrink-0 items-center gap-2">
                    <span class="flex h-[22px] items-center rounded-[4px] bg-[#ffcb05] px-1.5 text-[11px] font-[800] tracking-[-0.02em] text-[#1d1d1b]">MTN</span>
                    <span class="text-[16px] font-[600] text-[var(--mk-ink)]">MoMo</span>
                </li>
                <li class="flex shrink-0 items-center gap-2 opacity-70">
                    <span class="text-[16px] font-[650] tracking-[-0.02em] text-[#e40000]">airtel</span>
                    <span class="text-[16px] font-[500] text-[var(--mk-ink)]">Money</span>
                    <span class="rounded-full bg-[var(--mk-bg-soft)] px-2 py-0.5 text-[12px] text-[var(--mk-muted)] ring-1 ring-[var(--mk-border)]">Bientôt</span>
                </li>
                <li v-for="country in countryOptions" :key="country.value" class="flex shrink-0 items-center gap-2" :title="`${country.label}, ${country.devise}`">
                    <component :is="country.flag" class="h-[18px] w-[18px]" aria-hidden="true" />
                    <span class="text-[15px] text-[var(--mk-ink)]">{{ country.label }}</span>
                    <span class="mk-mono text-[12px] text-[var(--mk-quiet)]">{{ country.devise }}</span>
                </li>
            </ul>
        </div>
    </section>
</template>

<script setup lang="ts">
import { countryOptions } from '../../../data/merchantApps'
</script>

<style scoped>
.mk-strip {
    scrollbar-width: none;
}

.mk-strip::-webkit-scrollbar {
    display: none;
}
</style>
