<template>
    <!-- « Envie de vous lancer ? » : appel final commun aux pages du site -->
    <section class="relative bg-[var(--mk-bg-soft)]">
        <div class="mk-container grid gap-14 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8 lg:py-[120px]">
            <div v-reveal class="max-w-[520px]">
                <h2 class="mk-h2">{{ title }}</h2>
                <p class="mk-lead mt-4 !text-[var(--mk-text)]">
                    Créez votre compte en quelques minutes, générez vos clés et testez en sandbox. Vous passez en
                    production une fois votre dossier validé.
                </p>
                <div class="mt-8 flex flex-wrap gap-3">
                    <MkButton :to="LINKS.register" arrow>Démarrer maintenant</MkButton>
                    <MkButton :href="LINKS.docPdf" variant="secondary">Lire la documentation</MkButton>
                </div>
            </div>
            <div class="grid gap-10 sm:grid-cols-2 sm:gap-8">
                <div v-for="(item, index) in items" :key="item.title" v-reveal="index * 90">
                    <MkIconTile :icon="item.icon" />
                    <h3 class="mt-5 text-[16px] font-[500] text-[var(--mk-ink)]">{{ item.title }}</h3>
                    <p class="mt-1.5 text-[16px] leading-[1.5] text-[var(--mk-text)]">{{ item.text }}</p>
                    <MkLink class="mt-4 text-[16px]" v-bind="item.link">{{ item.cta }}</MkLink>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { FlaskConical, FileCode2 } from 'lucide-vue-next'
import MkButton from '../ui/MkButton.vue'
import MkLink from '../ui/MkLink.vue'
import MkIconTile from '../ui/MkIconTile.vue'
import { vReveal } from '../reveal'
import { LINKS } from '../links'

withDefaults(defineProps<{ title?: string }>(), { title: 'Envie de vous lancer ?' })

const items = [
    { icon: FlaskConical, title: 'Testez sans risque', text: 'Des numéros de test simulent un paiement réussi ou échoué, sans argent réel.', cta: 'Découvrir la sandbox', link: { to: { name: 'developpeurs', hash: '#sandbox' } } },
    { icon: FileCode2, title: 'Intégrez en quelques heures', text: 'Trois appels API et des webhooks signés pour suivre chaque paiement.', cta: 'Voir l’intégration', link: { to: { name: 'developpeurs' } } },
]
</script>
