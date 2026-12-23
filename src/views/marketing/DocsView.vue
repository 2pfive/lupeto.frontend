<template>
    <div class="pt-[76px]">
        <!-- En-tête de la documentation -->
        <header class="border-b border-[var(--mk-border-soft)] bg-[var(--mk-bg-soft)]">
            <div class="mk-container py-14 lg:py-20">
                <p class="mk-hero-in text-[15px] font-[500] text-[var(--mk-brand)]" style="--d: 0ms">Documentation · API de paiement v1</p>
                <h1 class="mk-display mk-hero-in mt-4 max-w-[820px]" style="--d: 80ms">
                    Encaissez des paiements Mobile Money depuis votre serveur.
                    <span class="mk-tone">Authentification, création de paiement, statuts, webhooks et sandbox.</span>
                </h1>
                <div class="mk-hero-in mt-8 flex flex-col gap-2 sm:flex-row sm:items-center" style="--d: 160ms">
                    <MkButton :to="{ hash: '#introduction' }" arrow>Commencer</MkButton>
                    <MkButton :href="LINKS.docPdf" variant="secondary">
                        <Download :size="16" class="mr-2" aria-hidden="true" />Télécharger le PDF
                    </MkButton>
                    <MkLink :to="LINKS.register" class="px-3 py-2">Obtenir des clés sandbox</MkLink>
                </div>

                <dl class="mk-hero-in mt-12 grid gap-3 md:grid-cols-3" style="--d: 240ms">
                    <div class="flex min-w-0 flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                        <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                            <Globe :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />URL de base
                        </dt>
                        <dd class="flex min-w-0 items-center gap-2">
                            <code class="mk-mono min-w-0 flex-1 truncate rounded-[4px] bg-[var(--mk-bg-soft)] px-2 py-1 text-[13px] text-[var(--mk-ink)]" :title="API_BASE_URL">{{ API_BASE_URL }}</code>
                            <button type="button" class="shrink-0 rounded-[4px] p-1.5 text-[var(--mk-muted)] transition-colors hover:bg-[var(--mk-brand-25)] hover:text-[var(--mk-brand)]"
                                :aria-label="baseCopied ? 'URL copiée' : 'Copier l’URL de base'" @click="copyBase">
                                <component :is="baseCopied ? Check : Copy" :size="15" aria-hidden="true" />
                            </button>
                        </dd>
                    </div>
                    <div class="flex flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                        <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                            <KeyRound :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />Authentification
                        </dt>
                        <dd class="text-[14px] leading-[1.55] text-[var(--mk-text)]">
                            <DocText text="Échangez votre clé et votre secret contre un token de 15 minutes, puis envoyez-le en `Authorization: Bearer`." />
                        </dd>
                    </div>
                    <div class="flex flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                        <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                            <FlaskConical :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />Environnements
                        </dt>
                        <dd class="text-[14px] leading-[1.55] text-[var(--mk-text)]">
                            <DocText text="`LPSDX-…` : sandbox, paiements simulés. `LPPRD-…` : production, KYC validé requis." />
                        </dd>
                    </div>
                </dl>
            </div>
        </header>

        <div class="mk-container grid gap-10 py-10 lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-14 lg:py-16">
            <!-- Sommaire : colonne collante sur grand écran, menu repliable sur mobile -->
            <aside class="hidden lg:block">
                <div class="mk-docs-aside sticky top-6 max-h-[calc(100vh-48px)] overflow-y-auto pr-2 pb-6">
                    <DocsSidebar :groups="NAV" :active-id="activeId" />
                </div>
            </aside>

            <div class="flex min-w-0 flex-col gap-12">
                <details ref="mobileTocRef" class="group rounded-[6px] border border-[var(--mk-border)] bg-white lg:hidden">
                    <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[15px] font-[500] text-[var(--mk-ink)]">
                        Sommaire
                        <ChevronDown :size="18" class="text-[var(--mk-muted)] transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div class="border-t border-[var(--mk-border-soft)] px-1 py-4">
                        <DocsSidebar :groups="NAV" :active-id="activeId" @navigate="closeMobileToc" />
                    </div>
                </details>

                <DocSection id="introduction" eyebrow="Guide" title="Introduction">
                    <DocParagraph v-for="text in INTRO_TEXT" :key="text" :text="text" />
                    <DocCallout><DocText :text="ASYNC_NOTICE" /></DocCallout>
                    <DocSubheading>Parcours d'intégration</DocSubheading>
                    <DocTable :columns="['Étape', 'Action', 'Appel']" :rows="INTEGRATION_STEPS" />
                </DocSection>

                <DocSection id="environnements" eyebrow="Guide" title="Opérateurs et environnements">
                    <DocSubheading>Opérateurs et pays pris en charge</DocSubheading>
                    <DocTable :columns="['Opérateur', 'Code', 'Région', 'Devise', 'Disponibilité']" :rows="OPERATORS" />
                    <DocSubheading>Environnements</DocSubheading>
                    <DocParagraph :text="ENVIRONMENTS_NOTE" />
                    <DocTable :columns="['', 'Sandbox', 'Production']" :rows="ENVIRONMENTS" />
                    <DocCallout>
                        URL de base : <code class="mk-mono text-[13.5px] break-all text-[var(--mk-brand)]">{{ API_BASE_URL }}</code>.
                        Le domaine de production vous est communiqué par LupétoPay.
                    </DocCallout>
                </DocSection>

                <DocSection id="authentification" eyebrow="Guide" title="Authentification">
                    <DocParagraph :text="AUTH_TEXT" />
                    <DocParagraph text="Échangez votre clé et votre secret contre un token (voir « Générer un token » dans la référence), puis transmettez-le dans l'en-tête `Authorization` de chaque appel à l'API de paiement :" />
                    <DocCode code="Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..." label="En-tête" />
                    <DocList :items="AUTH_USAGE" />
                    <MkLink :to="{ hash: `#${REF_IDS.token}` }" class="w-fit">Voir l'appel {{ tokenEndpoint.method }} {{ tokenEndpoint.path }}</MkLink>
                </DocSection>

                <DocSection id="objet-paiement" eyebrow="Guide" title="L'objet Paiement et ses statuts">
                    <DocTable :columns="['Champ', 'Description']" :rows="PAYMENT_FIELDS" />
                    <DocSubheading>Statuts</DocSubheading>
                    <div class="relative max-w-full overflow-x-auto rounded-[6px] border border-[var(--mk-border)]">
                        <table class="w-full border-collapse text-left text-[14.5px]">
                            <caption class="sr-only">Statuts d'un paiement</caption>
                            <tbody>
                                <tr v-for="row in PAYMENT_STATUS_DOCS" :key="row.status" class="border-b border-[var(--mk-border-soft)] align-middle last:border-b-0">
                                    <th scope="row" class="px-4 py-3 text-left font-[400] whitespace-nowrap"><StatusPill :status="row.status" /></th>
                                    <td class="px-4 py-3 text-[13px] whitespace-nowrap text-[var(--mk-muted)]">{{ row.final ? 'Statut final' : 'En cours' }}</td>
                                    <td class="min-w-[220px] px-4 py-3 leading-[1.55] text-[var(--mk-text)]">{{ row.description }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <DocCallout tone="warning"><DocText :text="STATUS_NOTICE" /></DocCallout>
                </DocSection>

                <DocSection id="webhooks" eyebrow="Guide" title="Webhooks">
                    <DocParagraph :text="WEBHOOK_TEXT" />
                    <DocCode :code="WEBHOOK_EXAMPLE" label="Corps · POST vers votre URL" />
                    <DocTable :columns="['En-tête', 'Rôle']" :rows="WEBHOOK_HEADERS" />
                    <DocSubheading>Vérifier la signature</DocSubheading>
                    <DocCode :code="WEBHOOK_VERIFY" label="Node.js" />
                    <DocList :items="WEBHOOK_RULES" />
                </DocSection>

                <DocSection id="idempotence" eyebrow="Guide" title="Idempotence et nouvelles tentatives">
                    <DocParagraph :text="IDEMPOTENCE_TEXT" />
                    <DocList :items="IDEMPOTENCE_RULES" />
                </DocSection>

                <DocSection id="erreurs" eyebrow="Guide" title="Erreurs">
                    <DocParagraph :text="ERROR_TEXT" />
                    <DocCode :code="ERROR_EXAMPLE" label="400 Bad Request" />
                    <DocTable :columns="['HTTP', 'Code', 'Cause']" :rows="errorRows" />
                    <DocSubheading>Motifs d'échec d'un paiement</DocSubheading>
                    <DocParagraph :text="FAILURE_TEXT" />
                </DocSection>

                <DocSection id="sandbox" eyebrow="Guide" title="Tester en sandbox">
                    <DocParagraph :text="SANDBOX_TEXT" />
                    <DocTable :columns="['Numéro du payeur', 'Résultat observé en sandbox']" :rows="sandboxRows" />
                    <DocCallout><DocText :text="SANDBOX_NOTICE" /></DocCallout>
                </DocSection>

                <DocSection id="exemple-complet" eyebrow="Guide" title="Exemple complet (Node.js)">
                    <DocParagraph :text="FULL_EXAMPLE_TEXT" />
                    <DocCode :code="FULL_EXAMPLE" label="JavaScript" />
                </DocSection>

                <DocSection id="bonnes-pratiques" eyebrow="Guide" title="Bonnes pratiques">
                    <DocList :items="BEST_PRACTICES" />
                </DocSection>

                <DocEndpoint :id="REF_IDS.token" :endpoint="tokenEndpoint" />
                <DocEndpoint :id="REF_IDS.create" :endpoint="createEndpoint">
                    <DocSubheading>Réponses</DocSubheading>
                    <DocTable :columns="['Code HTTP', 'Signification']" :rows="CREATE_RESPONSES" />
                </DocEndpoint>
                <DocEndpoint :id="REF_IDS.get" :endpoint="getEndpoint" />
                <DocEndpoint :id="REF_IDS.list" :endpoint="listEndpoint" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { Check, ChevronDown, Copy, Download, FlaskConical, Globe, KeyRound } from 'lucide-vue-next'
import MkButton from '../../components/marketing/ui/MkButton.vue'
import MkLink from '../../components/marketing/ui/MkLink.vue'
import StatusPill from '../../components/marketing/ui/StatusPill.vue'
import DocCallout from '../../components/marketing/docs/DocCallout.vue'
import DocCode from '../../components/marketing/docs/DocCode.vue'
import DocEndpoint from '../../components/marketing/docs/DocEndpoint.vue'
import DocList from '../../components/marketing/docs/DocList.vue'
import DocParagraph from '../../components/marketing/docs/DocParagraph.vue'
import DocSection from '../../components/marketing/docs/DocSection.vue'
import DocSubheading from '../../components/marketing/docs/DocSubheading.vue'
import DocTable from '../../components/marketing/docs/DocTable.vue'
import DocText from '../../components/marketing/docs/DocText.vue'
import DocsSidebar, { type DocsNavGroup } from '../../components/marketing/docs/DocsSidebar.vue'
import { LINKS } from '../../components/marketing/links'
import { API_BASE_URL, API_ERRORS, ENDPOINTS, PAYMENT_STATUS_DOCS, SANDBOX_NUMBERS } from '../../data/apiDocs'
import {
    ASYNC_NOTICE, AUTH_TEXT, AUTH_USAGE, BEST_PRACTICES, CREATE_RESPONSES, ENVIRONMENTS, ENVIRONMENTS_NOTE,
    ERROR_EXAMPLE, ERROR_TEXT, FAILURE_TEXT, FULL_EXAMPLE, FULL_EXAMPLE_TEXT, IDEMPOTENCE_RULES, IDEMPOTENCE_TEXT,
    INTEGRATION_STEPS, INTRO_TEXT, OPERATORS, PAYMENT_FIELDS, SANDBOX_NOTICE, SANDBOX_TEXT, STATUS_NOTICE,
    WEBHOOK_EXAMPLE, WEBHOOK_HEADERS, WEBHOOK_RULES, WEBHOOK_TEXT, WEBHOOK_VERIFY,
} from '../../data/apiGuide'
import { copyText } from '../../utils/clipboard'

const route = useRoute()
const [tokenEndpoint, createEndpoint, getEndpoint, listEndpoint] = ENDPOINTS

const REF_IDS = {
    token: 'api-token',
    create: 'api-creer-paiement',
    get: 'api-consulter-paiement',
    list: 'api-lister-paiements',
}

const NAV: DocsNavGroup[] = [
    {
        title: 'Guide',
        items: [
            { id: 'introduction', label: 'Introduction' },
            { id: 'environnements', label: 'Opérateurs et environnements' },
            { id: 'authentification', label: 'Authentification' },
            { id: 'objet-paiement', label: "L'objet Paiement et ses statuts" },
            { id: 'webhooks', label: 'Webhooks' },
            { id: 'idempotence', label: 'Idempotence' },
            { id: 'erreurs', label: 'Erreurs' },
            { id: 'sandbox', label: 'Tester en sandbox' },
            { id: 'exemple-complet', label: 'Exemple complet' },
            { id: 'bonnes-pratiques', label: 'Bonnes pratiques' },
        ],
    },
    {
        title: "Référence de l'API",
        items: [
            { id: REF_IDS.token, label: tokenEndpoint.title, method: tokenEndpoint.method },
            { id: REF_IDS.create, label: createEndpoint.title, method: createEndpoint.method },
            { id: REF_IDS.get, label: getEndpoint.title, method: getEndpoint.method },
            { id: REF_IDS.list, label: listEndpoint.title, method: listEndpoint.method },
        ],
    },
]

const SECTION_IDS = NAV.flatMap((group) => group.items.map((item) => item.id))

const errorRows = API_ERRORS.map((error) => [error.http, '`' + error.code + '`', error.description])
const sandboxRows = SANDBOX_NUMBERS.map((number) => ['`' + number.msisdn + '`', '`' + number.result + '`'])

/* ---------- Copie de l'URL de base ---------- */
const baseCopied = ref(false)
async function copyBase() {
    baseCopied.value = await copyText(API_BASE_URL)
    setTimeout(() => (baseCopied.value = false), 1800)
}

/* ---------- Sommaire mobile ---------- */
const mobileTocRef = ref<HTMLDetailsElement | null>(null)
function closeMobileToc() {
    if (mobileTocRef.value) mobileTocRef.value.open = false
}

/* ---------- Section active : la dernière dont le haut a franchi la ligne de repère ---------- */
const ACTIVE_LINE_PX = 140
const activeId = ref(SECTION_IDS[0])
let frame = 0

function updateActive() {
    frame = 0
    let current = SECTION_IDS[0]
    for (const id of SECTION_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= ACTIVE_LINE_PX) current = id
    }
    activeId.value = current
}

function onScroll() {
    if (!frame) frame = requestAnimationFrame(updateActive)
}

onMounted(() => {
    updateActive()
    window.addEventListener('scroll', onScroll, { passive: true })
    if (route.hash) keepHashInView(route.hash.slice(1))
})

/**
 * Chargement direct sur une ancre : la police web ré-agence le texte au-dessus de la cible
 * après le premier défilement. Pendant 2 s, et tant que le visiteur n'a pas pris la main,
 * on recale la cible à chaque changement de hauteur de la page.
 */
let stopKeeping: (() => void) | undefined
function keepHashInView(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    const realign = () => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 72 })
    const observer = new ResizeObserver(realign)
    observer.observe(document.body)
    const events = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
    const timer = setTimeout(() => stopKeeping?.(), 2000)
    stopKeeping = () => {
        observer.disconnect()
        clearTimeout(timer)
        events.forEach((name) => window.removeEventListener(name, stopKeeping!))
        stopKeeping = undefined
    }
    events.forEach((name) => window.addEventListener(name, stopKeeping!, { passive: true, once: true }))
}

onBeforeUnmount(() => {
    stopKeeping?.()
    window.removeEventListener('scroll', onScroll)
    cancelAnimationFrame(frame)
})
</script>

<style scoped>
.mk-docs-aside {
    scrollbar-width: thin;
    scrollbar-color: var(--mk-border) transparent;
}
</style>
