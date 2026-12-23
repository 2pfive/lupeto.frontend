<template>
    <!-- Bloc « plateformes » de la référence : grande maquette sur fond dégradé et trois avantages -->
    <section class="relative">
        <div class="mk-rule"></div>
        <div class="mk-container py-20 lg:py-[120px]">
            <div class="grid gap-6 lg:grid-cols-2 lg:gap-16">
                <div v-reveal>
                    <h2 class="mk-h4 max-w-[480px] lg:!text-[28px]">Pilotez votre activité au quotidien, en équipe</h2>
                    <MkButton class="mt-6" :to="{ name: 'gestion' }" arrow>Découvrir le tableau de bord</MkButton>
                </div>
                <p v-reveal="80" class="mk-lead max-w-[520px] lg:justify-self-end">
                    Volumes, taux de succès, transactions et webhooks de chacune de vos applications, au même endroit, avec
                    des droits adaptés à chaque membre de l’équipe.
                </p>
            </div>

            <div v-reveal class="mk-platform-bg relative mt-14 h-[300px] overflow-hidden rounded-[6px] sm:h-[420px] lg:mt-16 lg:h-[560px]">
                <DashboardVisual />
            </div>

            <div class="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                <div v-for="(item, index) in ITEMS" :key="item.title" v-reveal="index * 80" class="max-w-[370px]">
                    <MkIconTile :icon="item.icon" />
                    <p class="mt-5 text-[16px] leading-[1.55] text-[var(--mk-text)]"><span class="mk-strong">{{ item.title }}</span> {{ item.text }}</p>
                    <MkLink class="mt-4 text-[16px]" :to="item.to">{{ item.cta }}</MkLink>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { ChartNoAxesCombined, ScrollText, UsersRound } from 'lucide-vue-next'
import MkButton from '../ui/MkButton.vue'
import MkIconTile from '../ui/MkIconTile.vue'
import MkLink from '../ui/MkLink.vue'
import DashboardVisual from '../visuals/DashboardVisual.vue'
import { vReveal } from '../reveal'

const ITEMS = [
    { icon: ChartNoAxesCombined, title: 'Suivez vos volumes.', text: 'Montants encaissés, taux de succès et répartition par opérateur, application par application.', cta: 'Voir le tableau de bord', to: { name: 'gestion' } },
    { icon: UsersRound, title: 'Travaillez en équipe.', text: 'Invitez vos collaborateurs et attribuez à chacun un rôle et des permissions précises.', cta: 'Voir les rôles', to: { name: 'gestion', hash: '#equipes' } },
    { icon: ScrollText, title: 'Gardez une trace de tout.', text: 'Le journal d’audit enregistre les actions sensibles : clés, adresses IP, environnements.', cta: 'Voir le journal d’audit', to: { name: 'securite', hash: '#audit' } },
]
</script>

<style scoped>
.mk-platform-bg {
    background:
        radial-gradient(60% 80% at 0% 100%, rgba(236, 72, 153, 0.55), transparent 60%),
        radial-gradient(60% 90% at 100% 0%, rgba(251, 146, 60, 0.7), transparent 60%),
        linear-gradient(120deg, #c084fc 0%, #f0abfc 40%, #fdba74 100%);
}
</style>
