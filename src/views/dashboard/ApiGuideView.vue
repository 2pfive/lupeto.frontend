<template>
    <main ref="mainRef" class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <button type="button" @click="router.push({ name: 'api-docs' })"
            class="flex items-center gap-2 text-xs font-semibold text-muted hover:text-primary cursor-pointer w-fit">
            <ArrowLeft :size="14" />
            Retour à la référence de l'API
        </button>

        <PageHeader :icon="BookOpenText" title="Guide d'intégration"
            subtitle="API de paiement LupétoPay — version 1">
            <a :href="API_DOC_PDF" download
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <Download :size="14" />
                Télécharger le PDF
            </a>
        </PageHeader>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <aside class="lg:col-span-3 lg:sticky lg:top-0">
                <GuideToc :sections="GUIDE_SECTIONS" :active-id="activeId" @select="goTo" />
            </aside>

            <article class="lg:col-span-9 min-w-0 bg-white border border-default rounded-xs p-6 sm:p-8 flex flex-col gap-10">
                <GuideSection id="guide-intro" title="API de paiement LupétoPay" subtle>
                    <GuideParagraph v-for="text in INTRO_TEXT" :key="text" :text="text" />
                    <AlertMessage tone="info"><RichText :text="ASYNC_NOTICE" /></AlertMessage>
                    <h3 class="text-sm font-extrabold text-primary pt-2">Parcours d'intégration</h3>
                    <GuideTable :columns="['Étape', 'Action', 'Appel']" :rows="INTEGRATION_STEPS" />
                </GuideSection>

                <GuideSection id="guide-environnements" title="Opérateurs et environnements">
                    <h3 class="text-sm font-extrabold text-primary">Opérateurs et pays pris en charge</h3>
                    <GuideTable :columns="['Opérateur', 'Code', 'Région', 'Devise', 'Disponibilité']" :rows="OPERATORS" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Environnements</h3>
                    <GuideParagraph :text="ENVIRONMENTS_NOTE" />
                    <GuideTable :columns="['', 'Sandbox', 'Production']" :rows="ENVIRONMENTS" />
                    <AlertMessage tone="info">
                        URL de base : <code class="font-mono">{{ API_BASE_URL }}</code>. Le domaine de production vous est
                        communiqué par LupétoPay.
                    </AlertMessage>
                </GuideSection>

                <GuideSection id="guide-auth" title="1. Authentification">
                    <GuideParagraph :text="AUTH_TEXT" />
                    <EndpointHeading :endpoint="tokenEndpoint" />
                    <ParamsTable :params="tokenEndpoint.params" />
                    <EndpointExample :endpoint="tokenEndpoint" />
                    <CodeBlock :code="tokenEndpoint.response.body" label="Réponse · 200 OK" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Utiliser le token</h3>
                    <GuideParagraph text="Transmettez le token dans l'en-tête `Authorization` de chaque appel à l'API de paiement :" />
                    <CodeBlock code="Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..." label="En-tête" />
                    <GuideList :items="AUTH_USAGE" />
                </GuideSection>

                <GuideSection id="guide-creer" title="2. Créer un paiement">
                    <EndpointHeading :endpoint="createEndpoint" />
                    <GuideParagraph :text="createEndpoint.description" />
                    <h3 class="text-sm font-extrabold text-primary">Corps de la requête</h3>
                    <ParamsTable :params="createEndpoint.params" />
                    <OperatorCodesTable />
                    <EndpointExample :endpoint="createEndpoint" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Réponses</h3>
                    <GuideTable :columns="['Code HTTP', 'Signification']" :rows="CREATE_RESPONSES" />
                    <CodeBlock :code="createEndpoint.response.body" :label="`Réponse · ${createEndpoint.response.status}`" />
                </GuideSection>

                <GuideSection id="guide-consulter" title="3. Consulter les paiements">
                    <h3 class="text-sm font-extrabold text-primary">Consulter un paiement</h3>
                    <EndpointHeading :endpoint="getEndpoint" />
                    <GuideParagraph :text="getEndpoint.description" />
                    <EndpointExample :endpoint="getEndpoint" />
                    <CodeBlock :code="getEndpoint.response.body" :label="`Réponse · ${getEndpoint.response.status}`" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Lister les paiements</h3>
                    <EndpointHeading :endpoint="listEndpoint" />
                    <GuideParagraph :text="listEndpoint.description" />
                    <ParamsTable :params="listEndpoint.params" />
                    <CodeBlock :code="listEndpoint.response.body" :label="`Réponse · ${listEndpoint.response.status}`" />
                </GuideSection>

                <GuideSection id="guide-objet" title="4. L'objet Paiement et ses statuts">
                    <GuideTable :columns="['Champ', 'Description']" :rows="PAYMENT_FIELDS" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Statuts</h3>
                    <div class="w-full overflow-x-auto border border-default rounded-xs">
                        <table class="w-full border-collapse text-[11px]">
                            <tbody>
                                <tr v-for="row in PAYMENT_STATUS_DOCS" :key="row.status"
                                    class="border-b border-[var(--color-border-light)] last:border-b-0 align-middle">
                                    <td class="px-3 py-2.5 font-mono font-bold text-main whitespace-nowrap">{{ row.status }}</td>
                                    <td class="px-3 py-2.5 whitespace-nowrap">
                                        <TagComponent :color="PAYMENT_STATUS[row.status].color">
                                            {{ row.final ? 'Statut final' : 'En cours' }}
                                        </TagComponent>
                                    </td>
                                    <td class="px-3 py-2.5 text-muted">{{ row.description }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <AlertMessage tone="warning"><RichText :text="STATUS_NOTICE" /></AlertMessage>
                </GuideSection>

                <GuideSection id="guide-webhooks" title="5. Webhooks">
                    <GuideParagraph :text="WEBHOOK_TEXT" />
                    <CodeBlock :code="WEBHOOK_EXAMPLE" label="Corps · POST vers votre URL" />
                    <GuideTable :columns="['En-tête', 'Rôle']" :rows="WEBHOOK_HEADERS" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Vérifier la signature</h3>
                    <CodeBlock :code="WEBHOOK_VERIFY" label="JavaScript" />
                    <GuideList :items="WEBHOOK_RULES" />
                </GuideSection>

                <GuideSection id="guide-idempotence" title="6. Idempotence et nouvelles tentatives">
                    <GuideParagraph :text="IDEMPOTENCE_TEXT" />
                    <GuideList :items="IDEMPOTENCE_RULES" />
                </GuideSection>

                <GuideSection id="guide-erreurs" title="7. Erreurs">
                    <GuideParagraph :text="ERROR_TEXT" />
                    <CodeBlock :code="ERROR_EXAMPLE" label="400 Bad Request" />
                    <GuideTable :columns="['HTTP', 'Code', 'Cause']" :rows="errorRows" />
                    <h3 class="text-sm font-extrabold text-primary pt-2">Motifs d'échec d'un paiement</h3>
                    <GuideParagraph :text="FAILURE_TEXT" />
                </GuideSection>

                <GuideSection id="guide-sandbox" title="8. Tester en sandbox">
                    <GuideParagraph :text="SANDBOX_TEXT" />
                    <GuideTable :columns="['Numéro du payeur', 'Résultat observé en sandbox']" :rows="sandboxRows" />
                    <AlertMessage tone="info"><RichText :text="SANDBOX_NOTICE" /></AlertMessage>
                </GuideSection>

                <GuideSection id="guide-exemple" title="9. Exemple complet (Node.js)">
                    <GuideParagraph :text="FULL_EXAMPLE_TEXT" />
                    <CodeBlock :code="FULL_EXAMPLE" label="JavaScript" />
                </GuideSection>

                <GuideSection id="guide-pratiques" title="10. Bonnes pratiques">
                    <GuideList :items="BEST_PRACTICES" />
                </GuideSection>
            </article>
        </div>
    </main>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, BookOpenText, Download } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import CodeBlock from '../../components/docs/CodeBlock.vue';
import EndpointExample from '../../components/docs/EndpointExample.vue';
import EndpointHeading from '../../components/docs/EndpointHeading.vue';
import GuideList from '../../components/docs/GuideList.vue';
import GuideParagraph from '../../components/docs/GuideParagraph.vue';
import GuideSection from '../../components/docs/GuideSection.vue';
import GuideTable from '../../components/docs/GuideTable.vue';
import GuideToc from '../../components/docs/GuideToc.vue';
import OperatorCodesTable from '../../components/docs/OperatorCodesTable.vue';
import ParamsTable from '../../components/docs/ParamsTable.vue';
import RichText from '../../components/docs/RichText.vue';
import {
    API_BASE_URL, API_DOC_PDF, API_ERRORS, ENDPOINTS, PAYMENT_STATUS_DOCS, SANDBOX_NUMBERS,
} from '../../data/apiDocs';
import {
    ASYNC_NOTICE, AUTH_TEXT, AUTH_USAGE, BEST_PRACTICES, CREATE_RESPONSES, ENVIRONMENTS, ENVIRONMENTS_NOTE,
    ERROR_EXAMPLE, ERROR_TEXT, FAILURE_TEXT, FULL_EXAMPLE, FULL_EXAMPLE_TEXT, GUIDE_SECTIONS, IDEMPOTENCE_RULES,
    IDEMPOTENCE_TEXT, INTEGRATION_STEPS, INTRO_TEXT, OPERATORS, PAYMENT_FIELDS, SANDBOX_NOTICE, SANDBOX_TEXT,
    STATUS_NOTICE, WEBHOOK_EXAMPLE, WEBHOOK_HEADERS, WEBHOOK_RULES, WEBHOOK_TEXT, WEBHOOK_VERIFY,
} from '../../data/apiGuide';
import { PAYMENT_STATUS } from '../../utils/payments';

const router = useRouter()
const mainRef = ref<HTMLElement | null>(null)
const activeId = ref(GUIDE_SECTIONS[0].id)

const [tokenEndpoint, createEndpoint, getEndpoint, listEndpoint] = ENDPOINTS

const errorRows = API_ERRORS.map((error) => [error.http, `\`${error.code}\``, error.description])
const sandboxRows = SANDBOX_NUMBERS.map((number) => [`\`${number.msisdn}\``, `\`${number.result}\``])

function goTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** Marge sous le haut de l'écran à partir de laquelle une section est considérée comme « en cours ». */
const ACTIVE_OFFSET_PX = 120

/** Section active = la dernière dont le haut est passé sous la ligne de repère. */
function updateActiveSection() {
    const container = mainRef.value
    if (!container) return
    const line = container.getBoundingClientRect().top + ACTIVE_OFFSET_PX
    let current = GUIDE_SECTIONS[0].id
    for (const section of GUIDE_SECTIONS) {
        const element = document.getElementById(section.id)
        if (element && element.getBoundingClientRect().top <= line) current = section.id
    }
    // en bas de page, la dernière section ne peut plus atteindre la ligne de repère
    const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 4
    activeId.value = atBottom ? GUIDE_SECTIONS[GUIDE_SECTIONS.length - 1].id : current
}

onMounted(() => mainRef.value?.addEventListener('scroll', updateActiveSection, { passive: true }))
onBeforeUnmount(() => mainRef.value?.removeEventListener('scroll', updateActiveSection))
</script>
