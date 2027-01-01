<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="Terminal" title="Console sandbox"
            subtitle="Testez l'API de paiement en sandbox depuis votre navigateur : aucun argent réel n'est débité." />

        <AlertMessage tone="info">
            Réservée aux clés <b>Sandbox</b> (<code class="font-mono">LPSDX-…</code>). Les clés de production sont refusées ici,
            par cette page et par le serveur. Le secret reste dans la mémoire de cet onglet : il n'est ni enregistré ni
            conservé après rechargement.
        </AlertMessage>

        <!-- Barre de requête -->
        <div class="flex items-center gap-2 flex-wrap">
            <div class="w-full md:w-80">
                <SelectInput v-model="endpointId" :options="endpointOptions" />
            </div>
            <div class="flex-1 min-w-64 flex items-center gap-2 border border-default rounded-xs bg-white px-3 py-2.5 overflow-hidden">
                <MethodBadge :method="endpoint.method" />
                <span class="font-mono text-xs text-muted truncate">{{ API_BASE_URL }}</span>
                <span class="font-mono text-xs font-bold text-main truncate">{{ requestPath }}</span>
            </div>
            <button type="button" :disabled="!canSend" @click="send"
                class="flex items-center gap-2 text-xs font-semibold text-white bg-primary rounded-xs px-5 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                <ThreeDotsBounceIcon v-if="sending" height="1.5em" />
                <template v-else>Envoyer <Send :size="13" /></template>
            </button>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
            <!-- Colonne gauche : identifiants et paramètres -->
            <div class="flex flex-col gap-4">
                <section class="p-4 bg-white rounded-xs border border-default flex flex-col gap-3">
                    <span class="text-xs font-extrabold text-main">Identifiants Sandbox</span>
                    <FormField label="Clé publique" :helper="keyHelper">
                        <TextInput v-model="credentials.key" icon="KeyRound" placeholder="LPSDX-xxxxxxxx" />
                    </FormField>
                    <FormField label="Secret" helper="Affiché une seule fois à la création de la clé.">
                        <PasswordInput v-model="credentials.secret" placeholder="LPSDX-yyyyyyyy" autocomplete="off" />
                    </FormField>
                    <div v-if="keyError" class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                        <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                        <span>{{ keyError }}</span>
                    </div>
                    <div v-else-if="tokenState" class="flex items-center justify-between gap-2 text-[11px] text-muted">
                        <span class="flex items-center gap-1.5 text-success font-semibold">
                            <LucidIcon name="CircleCheck" :size="13" /> Token obtenu, valable jusqu'à {{ tokenState.until }}
                        </span>
                        <button type="button" class="text-primary hover:underline cursor-pointer" @click="forgetToken">Oublier</button>
                    </div>
                    <span v-else class="text-[11px] text-light">
                        Le token est demandé automatiquement au premier envoi, puis renouvelé à son expiration.
                    </span>
                </section>

                <section v-if="endpoint.id !== 'token'" class="p-4 bg-white rounded-xs border border-default flex flex-col gap-3">
                    <span class="text-xs font-extrabold text-main">{{ endpoint.paramsTitle }}</span>

                    <template v-if="endpoint.id === 'create'">
                        <div class="flex items-center gap-2 flex-wrap text-[11px]">
                            <span class="text-light font-semibold">Numéros de test :</span>
                            <button v-for="number in SANDBOX_NUMBERS" :key="number.msisdn" type="button"
                                class="border border-default rounded-xs px-2 py-1 font-mono text-muted hover:border-[var(--color-primary)] cursor-pointer"
                                @click="useNumber(number.msisdn)" :title="number.result">
                                {{ number.msisdn }} · {{ number.result.split(' ')[0] }}
                            </button>
                            <button type="button" class="text-primary hover:underline cursor-pointer" @click="newReference">Nouvelle référence</button>
                        </div>
                        <JsonInput v-model="createBody" label="Corps de la requête" :rows="16" />
                    </template>

                    <template v-else-if="endpoint.id === 'get'">
                        <FormField label="Identifiant du paiement" required>
                            <TextInput v-model="paymentId" icon="Hash" placeholder="87600bfd-a0e1-4738-907d-ea323cfb83e1" />
                        </FormField>
                        <span v-if="lastPaymentId && paymentId !== lastPaymentId" class="text-[11px] text-light">
                            Dernier paiement créé ici :
                            <button type="button" class="font-mono text-primary hover:underline cursor-pointer" @click="paymentId = lastPaymentId">{{ lastPaymentId }}</button>
                        </span>
                    </template>

                    <template v-else>
                        <FormField label="Statut">
                            <SelectInput v-model="listQuery.status" :options="STATUS_OPTIONS" placeholder="Tous" />
                        </FormField>
                        <div class="grid grid-cols-2 gap-3">
                            <FormField label="Page"><TextInput v-model="listQuery.page" type="number" /></FormField>
                            <FormField label="Taille de page"><TextInput v-model="listQuery.page_size" type="number" /></FormField>
                        </div>
                    </template>

                    <div v-if="bodyError" class="flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                        <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                        <span>{{ bodyError }}</span>
                    </div>
                </section>

                <p class="text-[11px] text-light leading-relaxed">
                    {{ endpoint.description }}
                </p>
            </div>

            <!-- Colonne droite : curl et réponse -->
            <div class="flex flex-col gap-4">
                <CodeBlock :code="curlPreview" label="cURL" />

                <div class="rounded-xs overflow-hidden border border-white/10 bg-sidebar">
                    <div class="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10">
                        <span class="text-[10px] font-semibold text-light">Réponse</span>
                        <span v-if="response" class="flex items-center gap-3 text-[10px] font-semibold">
                            <span :class="statusClass">{{ response.status }} {{ response.statusText }}</span>
                            <span class="text-light">{{ response.ms }} ms</span>
                            <button type="button" class="text-light hover:text-white cursor-pointer" @click="copyResponse">
                                {{ responseCopied ? 'Copié' : 'Copier' }}
                            </button>
                        </span>
                    </div>
                    <pre v-if="response" class="p-3 text-[11px] leading-relaxed font-mono text-white/90 overflow-auto max-h-[28rem] scrollbar-thin-primary"><code>{{ response.body }}</code></pre>
                    <div v-else class="p-6 text-center text-[11px] text-light">
                        La réponse de l'API s'affichera ici après l'envoi.
                    </div>
                </div>

                <div v-if="explanation" class="flex items-start gap-2 bg-warning-soft text-warning rounded-xs px-3 py-2.5 text-[11px] font-medium">
                    <LucidIcon name="AlertTriangle" :size="14" class="shrink-0 mt-0.5" />
                    <span>{{ explanation }}</span>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Send, Terminal } from 'lucide-vue-next';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
import FormField from '../../components/common/forms/FormField.vue';
import TextInput from '../../components/common/forms/TextInput.vue';
import PasswordInput from '../../components/common/forms/PasswordInput.vue';
import JsonInput from '../../components/common/forms/JsonInput.vue';
import SelectInput from '../../components/common/forms/SelectInput.vue';
import CodeBlock from '../../components/docs/CodeBlock.vue';
import MethodBadge from '../../components/docs/MethodBadge.vue';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import { API_BASE_URL, ENDPOINTS, SANDBOX_NUMBERS } from '../../data/apiDocs';
import { copyText } from '../../utils/clipboard';

const SANDBOX_PREFIX = 'LPSDX-'
const PRODUCTION_PREFIX = 'LPPRD-'
/** Un token vaut 15 minutes : on le renouvelle un peu avant. */
const TOKEN_LIFETIME_MS = 14 * 60_000

const endpointId = ref('create')
const endpoint = computed(() => ENDPOINTS.find((e) => e.id === endpointId.value) ?? ENDPOINTS[0])
const endpointOptions = ENDPOINTS.map((e) => ({ label: `${e.method} · ${e.title}`, value: e.id }))

const credentials = reactive({ key: '', secret: '' })
const token = ref<{ value: string; obtainedAt: number } | null>(null)

const STATUS_OPTIONS = ['PENDING', 'PROCESSING', 'SUCCESSFUL', 'FAILED', 'EXPIRED'].map((value) => ({ label: value, value }))

// ----- corps et paramètres des requêtes -----
const newRef = () => `TEST-${Date.now().toString(36).toUpperCase()}`
const defaultCreate = () => JSON.stringify({
    amount: 1000,
    currency: 'XAF',
    payer: { msisdn: SANDBOX_NUMBERS[0].msisdn },
    merchant_reference: newRef(),
    description: 'Test console sandbox',
}, null, 2)

const createBody = ref(defaultCreate())
const paymentId = ref('')
const lastPaymentId = ref('')
const listQuery = reactive({ status: '', page: '1', page_size: '20' })

function useNumber(msisdn: string) {
    try {
        const body = JSON.parse(createBody.value)
        body.payer = { ...(body.payer ?? {}), msisdn }
        createBody.value = JSON.stringify(body, null, 2)
    } catch { createBody.value = defaultCreate() }
}

function newReference() {
    try {
        const body = JSON.parse(createBody.value)
        body.merchant_reference = newRef()
        createBody.value = JSON.stringify(body, null, 2)
    } catch { createBody.value = defaultCreate() }
}

// ----- sécurité : la console n'accepte que les clés Sandbox -----
const trimmedKey = computed(() => credentials.key.trim())
const keyError = computed(() => {
    if (trimmedKey.value.toUpperCase().startsWith(PRODUCTION_PREFIX)) {
        return "Clé de production refusée : la console sandbox n'accepte que les clés Sandbox (LPSDX-…). N'entrez jamais un secret de production dans un navigateur."
    }
    if (trimmedKey.value && !trimmedKey.value.startsWith(SANDBOX_PREFIX)) return 'Clé invalide : une clé Sandbox commence par LPSDX-.'
    return ''
})
const keyHelper = 'Créez-la dans « App marchandes », Clés API (environnement Sandbox).'

const tokenState = computed(() => token.value ? {
    until: new Date(token.value.obtainedAt + 15 * 60_000).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
} : null)
function forgetToken() { token.value = null }

// ----- requête construite à partir de l'endpoint choisi -----
const bodyError = ref('')

const requestPath = computed(() => {
    if (endpoint.value.id === 'get') return `/payment/collections/${paymentId.value.trim() || '{id}'}`
    if (endpoint.value.id === 'list') {
        const params = new URLSearchParams()
        if (listQuery.status) params.set('status', listQuery.status)
        if (listQuery.page) params.set('page', listQuery.page)
        if (listQuery.page_size) params.set('page_size', listQuery.page_size)
        const query = params.toString()
        return `/payment/collections${query ? `?${query}` : ''}`
    }
    return endpoint.value.path
})

const requestBody = computed(() => {
    if (endpoint.value.id === 'token') return { key: trimmedKey.value || 'LPSDX-xxxxxxxx', secret: credentials.secret ? '<secret>' : 'LPSDX-yyyyyyyy' }
    if (endpoint.value.id === 'create') {
        try { return JSON.parse(createBody.value) } catch { return null }
    }
    return undefined
})

const curlPreview = computed(() => {
    const lines = [`curl -X ${endpoint.value.method} "${API_BASE_URL}${requestPath.value}"`]
    if (endpoint.value.authenticated) lines.push('  -H "Authorization: Bearer $TOKEN"')
    if (requestBody.value) {
        lines.push('  -H "Content-Type: application/json"')
        lines.push(`  -d '${JSON.stringify(requestBody.value, null, 2).replace(/\n/g, '\n  ')}'`)
    }
    return lines.join(' \\\n')
})

const canSend = computed(() => {
    if (sending.value || !trimmedKey.value || !credentials.secret || keyError.value) return false
    if (endpoint.value.id === 'get' && !paymentId.value.trim()) return false
    return true
})

// ----- envoi -----
const sending = ref(false)
const response = ref<{ status: number; statusText: string; ms: number; body: string } | null>(null)
const explanation = ref('')
const responseCopied = ref(false)

const statusClass = computed(() => {
    const status = response.value?.status ?? 0
    return status >= 200 && status < 300 ? 'text-success' : status >= 400 ? 'text-error' : 'text-warning'
})

/** Toutes les requêtes portent l'en-tête de la console : le serveur y refuse les clés de production. */
async function call(path: string, init: { method: string; body?: unknown; token?: string }) {
    const started = performance.now()
    const result = await fetch(`${API_BASE_URL}${path}`, {
        method: init.method,
        credentials: 'omit',
        headers: {
            'x-lupetopay-console': 'sandbox',
            ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
        },
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    })
    const text = await result.text()
    let parsed: any = null
    try { parsed = JSON.parse(text) } catch { /* corps non JSON : affiché tel quel */ }
    return { result, parsed, text, ms: Math.round(performance.now() - started) }
}

async function ensureToken(force = false): Promise<string> {
    if (!force && token.value && Date.now() - token.value.obtainedAt < TOKEN_LIFETIME_MS) return token.value.value
    const { result, parsed, text, ms } = await call('/auth/api-keys/token', {
        method: 'POST', body: { key: trimmedKey.value, secret: credentials.secret },
    })
    if (!result.ok || !parsed?.data?.token) {
        // l'échec d'obtention du jeton est lui aussi montré tel quel dans le panneau de réponse
        showResponse(result, parsed, text, ms)
        throw new Error('token')
    }
    token.value = { value: parsed.data.token, obtainedAt: Date.now() }
    return token.value.value
}

function showResponse(result: Response, parsed: any, text: string, ms: number) {
    response.value = {
        status: result.status,
        statusText: result.statusText,
        ms,
        body: parsed ? JSON.stringify(parsed, null, 2) : text || '(corps vide)',
    }
    explanation.value = explain(result.status, parsed?.code)
}

const EXPLANATIONS: Record<string, string> = {
    IP_NOT_ALLOWED: "Votre application a une whitelist : ajoutez l'adresse IP indiquée dans « IP autorisées » (celle de ce navigateur, pas de votre serveur).",
    CONSOLE_PRODUCTION_FORBIDDEN: "Cette clé est une clé de production : la console n'accepte que les clés Sandbox.",
    APPLICATION_DISABLED: "L'application est suspendue ou désactivée : réactivez-la dans « App marchandes ».",
    UNAUTHORIZED: 'Token absent, invalide ou expiré : renvoyez la requête, un nouveau token sera demandé.',
    DUPLICATE_REFERENCE: 'Cette référence existe déjà avec un autre montant : cliquez sur « Nouvelle référence ».',
}
const explain = (status: number, code?: string) =>
    (code && EXPLANATIONS[code]) || (status === 0 ? "Le serveur n'a pas répondu (réseau ou CORS)." : '')

async function send() {
    if (!canSend.value) return
    bodyError.value = ''
    explanation.value = ''

    let body: unknown
    if (endpoint.value.id === 'create') {
        try { body = JSON.parse(createBody.value) } catch {
            bodyError.value = "Le corps n'est pas un JSON valide."
            return
        }
    }

    sending.value = true
    try {
        if (endpoint.value.id === 'token') {
            const { result, parsed, text, ms } = await call('/auth/api-keys/token', {
                method: 'POST', body: { key: trimmedKey.value, secret: credentials.secret },
            })
            if (result.ok && parsed?.data?.token) token.value = { value: parsed.data.token, obtainedAt: Date.now() }
            // le token n'est jamais affiché en clair dans la page : seul l'en-tête l'utilise
            if (parsed?.data?.token) parsed.data.token = `${String(parsed.data.token).slice(0, 18)}… (masqué)`
            showResponse(result, parsed, text, ms)
            return
        }

        let jwt = await ensureToken()
        let outcome = await call(requestPath.value, { method: endpoint.value.method, body, token: jwt })
        if (outcome.result.status === 401) { // token expiré entre-temps : une seule nouvelle tentative
            jwt = await ensureToken(true)
            outcome = await call(requestPath.value, { method: endpoint.value.method, body, token: jwt })
        }
        showResponse(outcome.result, outcome.parsed, outcome.text, outcome.ms)

        const created = outcome.parsed?.data?.id
        if (endpoint.value.id === 'create' && outcome.result.ok && created) {
            lastPaymentId.value = created
            paymentId.value = created
        }
    } catch (error: any) {
        if (error?.message !== 'token') {
            response.value = { status: 0, statusText: 'Erreur réseau', ms: 0, body: String(error?.message ?? error) }
            explanation.value = explain(0)
        }
    } finally {
        sending.value = false
    }
}

async function copyResponse() {
    if (!response.value) return
    responseCopied.value = await copyText(response.value.body)
    setTimeout(() => { responseCopied.value = false }, 1500)
}
</script>
