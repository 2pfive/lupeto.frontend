<template>
    <div class="pt-[76px]">
        <ProductSubnav title="Développeurs" :items="SUBNAV" />

        <!-- Hero sombre : l'API d'abord -->
        <section class="mk-dark relative overflow-hidden">
            <div class="mk-dev-hero-glow pointer-events-none absolute inset-0" aria-hidden="true"></div>
            <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] opacity-60" aria-hidden="true">
                <WaveLines />
            </div>
            <div class="mk-container relative grid gap-12 pt-16 pb-[180px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:pt-24 lg:pb-[200px]">
                <div>
                    <p class="mk-hero-in text-[15px] font-[500] text-[var(--mk-brand-300)]" style="--d: 0ms">API REST · Webhooks · Sandbox</p>
                    <h1 class="mk-display mk-hero-in mt-5" style="--d: 80ms">
                        Une API de paiement pensée pour les développeurs.
                        <span class="mk-tone">Trois appels pour encaisser, des statuts clairs, des webhooks signés.</span>
                    </h1>
                    <div class="mk-hero-in mt-10 flex flex-col gap-2 sm:flex-row" style="--d: 180ms">
                        <MkButton :href="LINKS.docPdf" size="lg" arrow>Lire la documentation</MkButton>
                        <MkButton :to="LINKS.register" size="lg" variant="dark-outline">Obtenir des clés de test</MkButton>
                    </div>
                </div>
                <div class="mk-hero-in h-[400px] overflow-hidden rounded-[6px] bg-[var(--mk-dark-2)] ring-1 ring-[var(--mk-dark-border)] mk-shadow sm:h-[440px]"
                    style="--d: 260ms">
                    <CodeEditor />
                </div>
            </div>
        </section>

        <!-- Premier paiement -->
        <section id="premier-paiement" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Démarrer" title="Encaisser un premier paiement."
                    tone="De la création de l’application au statut final, en cinq étapes."
                    :stat="{ value: '15 min', label: 'durée de validité d’un token : gardez-le en cache côté serveur' }">
                    L’API s’appelle uniquement depuis votre serveur. Votre secret ne doit jamais apparaître dans une application mobile,
                    un site web ou un dépôt de code.
                </SectionIntro>
                <ol class="mt-16 grid gap-px overflow-hidden rounded-[6px] bg-[var(--mk-border-soft)] ring-1 ring-[var(--mk-border-soft)] md:grid-cols-2 lg:grid-cols-5">
                    <li v-for="(step, index) in INTEGRATION_STEPS" :key="step[0]" v-reveal="index * 70" class="flex flex-col bg-white p-6">
                        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--mk-brand-50)] text-[13px] font-[500] text-[var(--mk-brand)]">{{ step[0] }}</span>
                        <p class="mt-5 flex-1 text-[15px] leading-[1.6] text-[var(--mk-text)]"><InlineCode :text="step[1]" /></p>
                        <p class="mt-5 text-[13px] text-[var(--mk-muted)]"><InlineCode :text="step[2]" /></p>
                    </li>
                </ol>
            </div>
        </section>

        <!-- Statuts -->
        <section id="statuts" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Statuts de paiement" title="Cinq statuts, trois issues possibles">
                    Le traitement est asynchrone : une création réussie signifie que la demande a été transmise à l’opérateur.
                    Ne livrez jamais une commande avant le statut SUCCESSFUL.
                    <template #action>
                        <dl class="space-y-3">
                            <div v-for="doc in PAYMENT_STATUS_DOCS" :key="doc.status" class="grid grid-cols-[124px_1fr] items-start gap-3">
                                <dt><StatusPill :status="doc.status" /></dt>
                                <dd class="text-[14.5px] leading-[1.55] text-[var(--mk-text)]">
                                    <InlineCode :text="doc.description" />
                                    <span v-if="doc.final" class="ml-1 text-[var(--mk-muted)]">· final</span>
                                </dd>
                            </div>
                        </dl>
                    </template>
                    <template #visual><StatusFlow /></template>
                </SplitRow>
            </div>
        </section>

        <!-- Webhooks -->
        <section id="webhooks" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Webhooks" title="Soyez prévenu à la fin de chaque paiement."
                    tone="Une requête POST signée, retentée automatiquement si votre serveur ne répond pas."
                    :stat="{ value: '10 s', label: 'pour répondre 2xx, sinon l’envoi est retenté après 30 s, 2 min, 10 min, 1 h puis 6 h' }" />
                <div class="mt-14 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <div v-reveal class="h-[470px] overflow-hidden rounded-[6px] ring-1 ring-[var(--mk-border-soft)]">
                        <WebhookVisual />
                    </div>
                    <div v-reveal="100" class="mk-dark flex flex-col overflow-hidden rounded-[6px] bg-[var(--mk-dark)]">
                        <div class="flex items-center justify-between border-b border-white/10 px-5 py-3">
                            <p class="text-[13px] text-white">Vérifier la signature</p>
                            <p class="mk-mono text-[12px] text-[var(--mk-dark-muted)]">Node.js</p>
                        </div>
                        <pre class="mk-mono flex-1 overflow-auto p-5 text-[12.5px] leading-[1.75] text-[#e7e3ff]"><code v-html="verifyHtml"></code></pre>
                    </div>
                </div>
                <div class="mt-14 grid gap-10 md:grid-cols-3">
                    <div v-for="(header, index) in WEBHOOK_HEADERS" :key="header[0]" v-reveal="index * 80">
                        <p class="text-[15px] font-[500] text-[var(--mk-ink)]"><InlineCode :text="header[0]" /></p>
                        <p class="mt-3 text-[15px] leading-[1.6] text-[var(--mk-muted)]"><InlineCode :text="header[1]" /></p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Sandbox -->
        <section id="sandbox" class="mk-surface py-20 lg:py-[120px]">
            <div class="mk-container">
                <SplitRow eyebrow="Sandbox" title="Testez sans argent réel" reverse :checks="SANDBOX_CHECKS">
                    Avec une clé LPSDX, les paiements sont simulés sur la sandbox de l’opérateur. Aucune notification n’est envoyée
                    sur un vrai téléphone, et le paiement évolue seul vers son statut final, en général en moins de 30 secondes.
                    <template #action>
                        <div class="overflow-hidden rounded-[6px] bg-white ring-1 ring-[var(--mk-border-soft)]">
                            <div class="grid grid-cols-2 border-b border-[var(--mk-border-soft)] px-4 py-2.5 text-[12.5px] text-[var(--mk-muted)]">
                                <span>Numéro de test</span><span>Résultat</span>
                            </div>
                            <div v-for="row in SANDBOX_NUMBERS" :key="row.msisdn" class="grid grid-cols-2 border-b border-[var(--mk-border-soft)] px-4 py-3 text-[14px] last:border-0">
                                <span class="mk-mono text-[var(--mk-ink)]">{{ row.msisdn }}</span>
                                <span class="mk-mono text-[13px] text-[var(--mk-text)]">{{ row.result }}</span>
                            </div>
                        </div>
                        <div class="mt-6 flex flex-col gap-2 sm:flex-row">
                            <MkButton :to="LINKS.register" arrow>Créer un compte gratuit</MkButton>
                            <MkButton :to="{ name: 'sandbox-console' }" variant="secondary">Ouvrir la console sandbox</MkButton>
                        </div>
                    </template>
                    <template #visual>
                        <div class="h-[470px] overflow-hidden rounded-[6px] ring-1 ring-[var(--mk-border-soft)]">
                            <SandboxVisual />
                        </div>
                    </template>
                </SplitRow>
            </div>
        </section>

        <!-- Production -->
        <section id="production" class="py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Production" title="Passez en production quand vous êtes prêt."
                    tone="Une seule URL de base : c’est la clé utilisée qui décide si le paiement est réel." />
                <div class="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
                    <div v-reveal class="min-w-0">
                        <div class="relative overflow-x-auto rounded-[6px] ring-1 ring-[var(--mk-border-soft)]">
                            <table class="w-full min-w-[560px] text-left text-[14.5px]">
                                <thead>
                                    <tr class="bg-[var(--mk-bg-soft)] text-[13px] text-[var(--mk-muted)]">
                                        <th scope="col" class="px-5 py-3 font-[450]"><span class="sr-only">Critère</span></th>
                                        <th scope="col" class="px-5 py-3 font-[500] text-[var(--mk-ink)]">Sandbox</th>
                                        <th scope="col" class="px-5 py-3 font-[500] text-[var(--mk-ink)]">Production</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="row in ENVIRONMENTS" :key="row[0]" class="border-t border-[var(--mk-border-soft)] align-top">
                                        <th scope="row" class="px-5 py-4 font-[450] text-[var(--mk-muted)]">{{ row[0] }}</th>
                                        <td class="px-5 py-4 leading-[1.55] text-[var(--mk-text)]"><InlineCode :text="row[1]" /></td>
                                        <td class="px-5 py-4 leading-[1.55] text-[var(--mk-text)]"><InlineCode :text="row[2]" /></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div v-reveal="100">
                        <h3 class="mk-h4">Avant de basculer</h3>
                        <p class="mt-3 text-[15px] leading-[1.6] text-[var(--mk-muted)]">Le passage en production se demande depuis le tableau de bord, une fois ces conditions réunies :</p>
                        <CheckList class="mt-6" :items="PRODUCTION_CHECKS" />
                        <MkLink class="mt-7" :to="{ name: 'securite', hash: '#kyc' }">Comprendre la vérification</MkLink>
                    </div>
                </div>
            </div>
        </section>

        <!-- Erreurs -->
        <section id="erreurs" class="border-t border-[var(--mk-border-soft)] py-20 lg:py-[120px]">
            <div class="mk-container">
                <SectionIntro eyebrow="Erreurs" title="Des erreurs faites pour votre code."
                    tone="Un code stable pour votre programme, un message en français pour les humains." />
                <div v-reveal class="mt-12">
                    <div role="tablist" aria-label="Codes HTTP" class="flex flex-wrap gap-1.5" @keydown="onTabKey">
                        <button v-for="(http, index) in HTTP_CODES" :key="http" ref="tabRefs" type="button" role="tab"
                            :aria-selected="http === selectedHttp" :tabindex="http === selectedHttp ? 0 : -1"
                            class="mk-mono rounded-full px-3.5 py-1.5 text-[13px] transition-colors"
                            :class="http === selectedHttp ? 'bg-[var(--mk-brand)] text-white' : 'bg-white text-[var(--mk-text)] ring-1 ring-[var(--mk-border)] hover:ring-[var(--mk-brand-200)]'"
                            @click="selectedHttp = http; focusIndex = index">{{ http }}</button>
                    </div>
                    <div role="tabpanel" class="mt-5 overflow-hidden rounded-[6px] bg-white ring-1 ring-[var(--mk-border-soft)]">
                        <div v-for="error in selectedErrors" :key="error.code"
                            class="grid gap-1 border-b border-[var(--mk-border-soft)] px-5 py-4 last:border-0 sm:grid-cols-[300px_1fr] sm:gap-6">
                            <span class="mk-mono text-[13.5px] text-[var(--mk-ink)]">{{ error.code }}</span>
                            <span class="text-[15px] leading-[1.55] text-[var(--mk-text)]">{{ error.description }}</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import ProductSubnav from '../../components/marketing/product/ProductSubnav.vue'
import SectionIntro from '../../components/marketing/product/SectionIntro.vue'
import SplitRow from '../../components/marketing/product/SplitRow.vue'
import CheckList from '../../components/marketing/product/CheckList.vue'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import CodeEditor from '../../components/marketing/ui/CodeEditor.vue'
import InlineCode from '../../components/marketing/ui/InlineCode.vue'
import StatusPill from '../../components/marketing/ui/StatusPill.vue'
import WaveLines from '../../components/marketing/visuals/WaveLines.vue'
import StatusFlow from '../../components/marketing/visuals/StatusFlow.vue'
import WebhookVisual from '../../components/marketing/visuals/WebhookVisual.vue'
import SandboxVisual from '../../components/marketing/visuals/SandboxVisual.vue'
import { LINKS } from '../../components/marketing/links'
import { highlight } from '../../components/marketing/codeSamples'
import { vReveal } from '../../components/marketing/reveal'
import { API_ERRORS, PAYMENT_STATUS_DOCS, SANDBOX_NUMBERS } from '../../data/apiDocs'
import { ENVIRONMENTS, INTEGRATION_STEPS, WEBHOOK_HEADERS, WEBHOOK_VERIFY } from '../../data/apiGuide'

const SUBNAV = [
    { id: 'premier-paiement', label: 'Démarrer' },
    { id: 'statuts', label: 'Statuts' },
    { id: 'webhooks', label: 'Webhooks' },
    { id: 'sandbox', label: 'Sandbox' },
    { id: 'production', label: 'Production' },
    { id: 'erreurs', label: 'Erreurs' },
    { label: 'Référence PDF', href: LINKS.docPdf },
]

const verifyHtml = highlight(WEBHOOK_VERIFY)

const SANDBOX_CHECKS = [
    'Clé sandbox disponible dès la création de l’application',
    'Montants envoyés en XAF, comme en production',
    'Une clé sandbox ne voit que les paiements sandbox',
]

const PRODUCTION_CHECKS = [
    'Application active',
    'Dossier KYC et demande marchande validés',
    'Au moins une adresse IP autorisée',
]

const HTTP_CODES = [...new Set(API_ERRORS.map((error) => error.http))]
const selectedHttp = ref(HTTP_CODES[0])
const focusIndex = ref(0)
const tabRefs = ref<HTMLButtonElement[]>([])
const selectedErrors = computed(() => API_ERRORS.filter((error) => error.http === selectedHttp.value))

function onTabKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const step = event.key === 'ArrowRight' ? 1 : -1
    focusIndex.value = (focusIndex.value + step + HTTP_CODES.length) % HTTP_CODES.length
    selectedHttp.value = HTTP_CODES[focusIndex.value]
    tabRefs.value[focusIndex.value]?.focus()
}
</script>

<style scoped>
.mk-surface {
    background: var(--mk-bg-soft);
    border-top: 1px solid var(--mk-border-soft);
    border-bottom: 1px solid var(--mk-border-soft);
}

.mk-dev-hero-glow {
    background:
        radial-gradient(45% 60% at 85% 20%, rgba(139, 104, 242, 0.28), transparent 70%),
        radial-gradient(35% 50% at 10% 90%, rgba(236, 72, 153, 0.14), transparent 70%);
}

.mk-hero-in {
    animation: mk-hero-in 900ms var(--mk-ease) both;
    animation-delay: var(--d, 0ms);
}

@keyframes mk-hero-in {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: none; }
}
</style>
