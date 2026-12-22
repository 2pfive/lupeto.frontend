<template>
    <!-- Bloc « experts dédiés » de la référence : trois aides concrètes -->
    <section class="relative">
        <div class="mk-rule"></div>
        <div class="mk-container py-20 lg:py-[110px]">
            <h2 v-reveal class="mk-h3 max-w-[620px]">Tout pour réussir votre intégration, de la première ligne de code à la production</h2>
            <div class="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
                <div v-for="(item, index) in ITEMS" :key="item.title" v-reveal="index * 80" class="max-w-[360px]">
                    <MkIconTile :icon="item.icon" />
                    <p class="mt-5 text-[16px] leading-[1.55] text-[var(--mk-text)]"><span class="mk-strong">{{ item.title }}</span> {{ item.text }}</p>
                    <MkLink class="mt-4 text-[16px]" v-bind="item.link">{{ item.cta }}</MkLink>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { BadgeCheck, BookOpen, FlaskConical } from 'lucide-vue-next'
import MkIconTile from '../ui/MkIconTile.vue'
import MkLink from '../ui/MkLink.vue'
import { vReveal } from '../reveal'
import { LINKS } from '../links'

const ITEMS = [
    { icon: FlaskConical, title: 'Sandbox gratuite.', text: 'Créez un compte, générez vos clés de test et simulez vos premiers paiements sans engagement.', cta: 'Créer un compte', link: { to: LINKS.register } },
    { icon: BookOpen, title: 'Documentation complète.', text: 'Référence de chaque appel, statuts, codes d’erreur et exemples prêts à copier en cURL et JavaScript.', cta: 'Lire la documentation', link: { href: LINKS.docPdf } },
    { icon: BadgeCheck, title: 'Validation accompagnée.', text: 'L’équipe LupétoPay examine votre dossier KYC et votre demande marchande avant d’ouvrir la production.', cta: 'Comprendre la vérification', link: { to: { name: 'securite', hash: '#kyc' } } },
]
</script>
