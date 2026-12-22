<template>
    <!-- Bloc « entreprises de toutes tailles » de la référence : accordéon de cas d'usage -->
    <section class="relative">
        <div class="mk-container py-20 lg:pt-[120px] lg:pb-16">
            <MkHeading class="max-w-[820px]">
                <template #title>Une solution pour chaque activité.</template>
                Vente en ligne, application mobile, livraison ou établissement scolaire&nbsp;: vos clients paient avec le
                Mobile Money qu’ils utilisent déjà.
            </MkHeading>
        </div>
        <div class="mk-rule"></div>

        <div class="mk-container pt-14 pb-20 lg:pt-16 lg:pb-[120px]">
            <div class="grid gap-6 lg:grid-cols-2 lg:gap-16">
                <div v-reveal>
                    <h3 class="mk-h4 max-w-[480px]">Du commerçant indépendant à l’entreprise multiservice</h3>
                    <MkButton class="mt-6" :to="{ name: 'solutions' }" arrow>Voir les solutions</MkButton>
                </div>
                <p v-reveal="80" class="mk-lead max-w-[520px] lg:justify-self-end">
                    Une seule boutique ou plusieurs services&nbsp;: chaque activité dispose de son application, de ses clés
                    et de son suivi, dans le même espace.
                </p>
            </div>

            <ul class="mt-14 lg:mt-16">
                <li v-for="(item, index) in CASES" :key="item.id" class="border-b border-dashed border-[var(--mk-border)] first:border-t-0">
                    <div class="flex items-center gap-4 py-5">
                        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-white" :style="{ background: item.color }">
                            <component :is="item.icon" :size="20" :stroke-width="1.8" />
                        </span>
                        <h4 class="flex-1">
                            <button :id="`mk-case-${item.id}`" type="button" class="w-full text-left text-[18px] text-[var(--mk-ink)] lg:text-[22px] lg:tracking-[-0.01em]"
                                :aria-expanded="open === index" :aria-controls="`mk-case-panel-${item.id}`" @click="toggle(index)">
                                {{ item.title }}
                            </button>
                        </h4>
                        <MkButton v-if="open === index" class="hidden sm:inline-flex" size="md" variant="secondary" :to="{ name: 'solutions', hash: `#${item.id}` }" arrow>
                            Voir le cas d’usage
                        </MkButton>
                        <button v-else type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[var(--mk-brand-50)] text-[var(--mk-brand)] transition-colors hover:bg-[var(--mk-brand)] hover:text-white"
                            :aria-label="`Déplier : ${item.title}`" @click="toggle(index)">
                            <Plus :size="18" :stroke-width="1.8" />
                        </button>
                    </div>
                    <div :id="`mk-case-panel-${item.id}`" role="region" :aria-labelledby="`mk-case-${item.id}`" class="mk-collapse" :class="{ 'is-open': open === index }">
                        <div class="overflow-hidden">
                            <div class="pb-8">
                                <div class="h-[240px] overflow-hidden rounded-[6px] sm:h-[360px] lg:h-[500px]">
                                    <UseCaseScene :kind="item.id" />
                                </div>
                                <dl class="mt-6 grid gap-4 text-[15px] sm:grid-cols-3">
                                    <div v-for="fact in item.facts" :key="fact[0]">
                                        <dt class="inline font-[500] text-[var(--mk-ink)]">{{ fact[0] }}</dt>
                                        <dd class="ml-1 inline text-[var(--mk-muted)]">{{ fact[1] }}</dd>
                                    </div>
                                </dl>
                                <MkButton class="mt-6 sm:hidden" size="md" variant="secondary" :to="{ name: 'solutions', hash: `#${item.id}` }" arrow>
                                    Voir le cas d’usage
                                </MkButton>
                            </div>
                        </div>
                    </div>
                </li>
            </ul>
        </div>
    </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Bike, GraduationCap, Plus, ShoppingBag, Smartphone } from 'lucide-vue-next'
import MkHeading from '../ui/MkHeading.vue'
import MkButton from '../ui/MkButton.vue'
import UseCaseScene from '../visuals/UseCaseScene.vue'
import { vReveal } from '../reveal'

const CASES = [
    {
        id: 'e-commerce' as const,
        title: 'Vendez en ligne et encaissez au moment de la commande',
        icon: ShoppingBag,
        color: '#562ae6',
        facts: [['Confirmation', 'sur le téléphone du client'], ['Statut envoyé', 'à votre serveur par webhook'], ['Une référence', 'unique par commande']],
    },
    {
        id: 'applications-mobiles' as const,
        title: 'Faites payer dans votre application mobile',
        icon: Smartphone,
        color: '#2563eb',
        facts: [['Appel côté serveur', 'sans exposer votre secret'], ['Sandbox', 'pour tester chaque écran'], ['Statuts clairs', 'à afficher à l’utilisateur']],
    },
    {
        id: 'livraison' as const,
        title: 'Encaissez à la livraison, sans manipuler d’espèces',
        icon: Bike,
        color: '#ea580c',
        facts: [['Demande envoyée', 'au numéro du client'], ['Expiration', 'après 30 minutes sans réponse'], ['Suivi', 'dans le tableau de bord']],
    },
    {
        id: 'education' as const,
        title: 'Simplifiez le paiement des frais de scolarité',
        icon: GraduationCap,
        color: '#0d9488',
        facts: [['XAF ou XOF', 'selon le pays de l’application'], ['Historique', 'de chaque paiement'], ['Rôles', 'pour l’équipe administrative']],
    },
]

const open = ref<number | null>(0)
const toggle = (index: number) => (open.value = open.value === index ? null : index)
</script>

<style scoped>
.mk-collapse {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 500ms var(--mk-ease);
}

.mk-collapse.is-open {
    grid-template-rows: 1fr;
}
</style>
