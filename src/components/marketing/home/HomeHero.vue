<template>
    <section class="relative overflow-hidden">
        <!-- Le ruban passe derrière l'en-tête, comme sur la référence -->
        <div class="pointer-events-none absolute inset-x-0 -top-[76px] bottom-0" aria-hidden="true">
            <div class="mk-hero-ribbon absolute inset-0">
                <HeroRibbon />
            </div>
        </div>

        <div class="mk-container relative pt-[148px] pb-[120px] md:pt-[190px] lg:pt-[230px] lg:pb-[200px]">
            <div class="lg:pl-[104px]">
                <p class="mk-hero-in text-[14px] text-[var(--mk-ink)]" style="--d: 0ms">
                    MTN MoMo disponible au Congo <span class="ml-1.5 text-[var(--mk-muted)]">Airtel Money bientôt</span>
                </p>
                <h1 class="mk-display mk-hero-in mt-7 max-w-[1000px]" style="--d: 80ms">
                    Une infrastructure de paiement Mobile Money qui fait grandir votre activité.
                    <span class="mk-tone">Encaissez vos clients depuis votre site ou votre application, suivez chaque paiement en
                        temps réel et passez en production en toute sécurité.</span>
                </h1>
                <div class="mk-hero-in mt-10 flex flex-col gap-2 sm:flex-row" style="--d: 180ms">
                    <MkButton :to="LINKS.register" arrow>Démarrer maintenant</MkButton>
                    <MkButton :href="LINKS.docPdf" variant="secondary">
                        <FileText :size="17" :stroke-width="1.8" class="mr-2" />Lire la documentation
                    </MkButton>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { FileText } from 'lucide-vue-next'
import HeroRibbon from '../visuals/HeroRibbon.vue'
import MkButton from '../ui/MkButton.vue'
import { LINKS } from '../links'
</script>

<style scoped>
/* Sur petit écran, le texte occupe toute la largeur : le ruban s'efface vers le bas pour rester lisible. */
@media (max-width: 1023px) {
    .mk-hero-ribbon {
        -webkit-mask-image: linear-gradient(to bottom, #000 0, #000 22%, transparent 48%);
        mask-image: linear-gradient(to bottom, #000 0, #000 22%, transparent 48%);
    }
}

.mk-hero-in {
    animation: mk-hero-in 900ms var(--mk-ease) both;
    animation-delay: var(--d);
}

@keyframes mk-hero-in {
    from {
        opacity: 0;
        transform: translateY(14px);
    }
}
</style>
