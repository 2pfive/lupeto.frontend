/**
 * Contenu de la page « API & Doc ».
 * Les exemples sont générés à partir d'une seule définition par endpoint, pour
 * rester cohérents entre curl et JavaScript. Source de vérité : payment-service
 * (backend/services/payment-service) et le PDF « LupetoPay_API_Paiement_v1 ».
 */

import type { PaymentStatus } from '../services/payment'

export const API_BASE_URL: string = import.meta.env.VITE_BASE_URL || 'https://api.lupetopay.com/api/v1'

/** Fichier servi depuis /public. */
export const API_DOC_PDF = '/docs/LupetoPay_API_Paiement_v1.pdf'

export type HttpMethod = 'GET' | 'POST'
/** `json` : corps de la requête seul, prêt à coller dans l'onglet Body (raw, JSON) de Postman. */
export type DocLanguage = 'curl' | 'javascript' | 'json'

export interface DocParam {
    name: string
    type: string
    required: boolean
    description: string
}

export interface DocEndpoint {
    id: string
    method: HttpMethod
    path: string
    title: string
    description: string
    /** Faux pour la route qui délivre le token. */
    authenticated: boolean
    paramsTitle: string
    params: DocParam[]
    body?: Record<string, unknown>
    /** Affiche la liste des codes opérateur (champ `operator`). */
    showOperatorCodes?: boolean
    /** Chemin utilisé dans les exemples (identifiants fictifs remplis). */
    examplePath: string
    response: { status: string; body: string }
}

function indent(text: string, spaces: number): string {
    const pad = ' '.repeat(spaces)
    return text.split('\n').map((line, index) => (index === 0 ? line : pad + line)).join('\n')
}

export function buildExample(endpoint: DocEndpoint, language: DocLanguage): string {
    const { method, examplePath, body, authenticated } = endpoint

    if (language === 'json') return JSON.stringify(body ?? {}, null, 2)

    if (language === 'curl') {
        const url = `${API_BASE_URL}${examplePath}`
        const lines = [`curl -X ${method} ${examplePath.includes('?') ? `"${url}"` : url}`]
        if (authenticated) lines.push('  -H "Authorization: Bearer $TOKEN"')
        if (body) {
            lines.push('  -H "Content-Type: application/json"')
            lines.push(`  -d '${indent(JSON.stringify(body, null, 2), 2)}'`)
        }
        return lines.join(' \\\n')
    }

    const headers = [
        ...(authenticated ? ['    Authorization: `Bearer ${token}`,'] : []),
        ...(body ? ['    "Content-Type": "application/json",'] : []),
    ]
    const options = [
        `  method: "${method}",`,
        ...(headers.length ? ['  headers: {', ...headers, '  },'] : []),
        ...(body ? [`  body: JSON.stringify(${indent(JSON.stringify(body, null, 2), 2)}),`] : []),
    ]
    return [
        `const res = await fetch("${API_BASE_URL}${examplePath}", {`,
        ...options,
        '});',
        'const { success, data, message, code } = await res.json();',
    ].join('\n')
}

export const ENDPOINTS: DocEndpoint[] = [
    {
        id: 'token',
        method: 'POST',
        path: '/auth/api-keys/token',
        title: "Générer un token de paiement",
        description:
            "Échange la clé publique et le secret de votre application contre le token qui autorise les appels à l'API de paiement, valable 15 minutes. "
            + "À appeler depuis votre serveur uniquement : le secret ne doit jamais être exposé côté client.",
        authenticated: false,
        paramsTitle: 'Corps de la requête',
        params: [
            { name: 'key', type: 'string', required: true, description: 'Clé publique de l\'application (LPSDX-… en sandbox, LPPRD-… en production).' },
            { name: 'secret', type: 'string', required: true, description: 'Secret associé, affiché une seule fois à la création de la clé.' },
        ],
        body: { key: 'LPSDX-xxxxxxxx', secret: 'LPSDX-yyyyyyyy' },
        examplePath: '/auth/api-keys/token',
        response: {
            status: '200 OK',
            body: '{\n  "success": true,\n  "data": { "token": "eyJhbGciOiJSUzI1NiIs..." },\n  "message": "Token de paiement généré avec succès"\n}',
        },
    },
    {
        id: 'create',
        method: 'POST',
        path: '/payment/collections',
        title: 'Créer un paiement',
        description:
            "Envoie une demande de paiement Mobile Money au payeur. Le traitement est asynchrone : une réponse "
            + "réussie signifie que la demande est transmise à l'opérateur, pas que le client a payé. "
            + "Seul le statut SUCCESSFUL confirme l'encaissement.",
        authenticated: true,
        paramsTitle: 'Corps de la requête',
        params: [
            { name: 'amount', type: 'entier', required: true, description: 'Montant strictement positif, sans décimales (ex. 15000).' },
            { name: 'currency', type: 'string', required: false, description: 'Code ISO 4217. XAF par défaut.' },
            { name: 'payer.msisdn', type: 'string', required: true, description: 'Numéro Mobile Money du payeur (ex. 242069371929).' },
            { name: 'payer.first_name', type: 'string', required: false, description: 'Prénom du payeur (60 caractères max). Recommandé en production : transmis à l\'opérateur.' },
            { name: 'payer.last_name', type: 'string', required: false, description: 'Nom du payeur (60 caractères max). Recommandé en production.' },
            { name: 'payer.email', type: 'string', required: false, description: 'E-mail du payeur (reçu de paiement). Recommandé en production.' },
            { name: 'merchant_reference', type: 'string', required: true, description: 'Votre référence unique (64 caractères max). Clé d\'idempotence : un rejeu ne débite pas deux fois.' },
            { name: 'operator', type: 'string', required: false, description: 'Code opérateur (voir la liste ci-dessous). Déduit du numéro s\'il est absent.' },
            { name: 'description', type: 'string', required: false, description: '160 caractères max, affichée au payeur. Corps encodé en UTF-8.' },
            { name: 'metadata', type: 'objet', required: false, description: 'Données libres renvoyées telles quelles (2 Ko max).' },
        ],
        body: {
            amount: 15000,
            currency: 'XAF',
            payer: { msisdn: '242069371929', first_name: 'Jean', last_name: 'Mabiala', email: 'jean@exemple.com' },
            merchant_reference: 'CMD-2026-000123',
            operator: 'MTN_CG',
            description: 'Commande #123',
            metadata: { customer_id: 'C-981' },
        },
        showOperatorCodes: true,
        examplePath: '/payment/collections',
        response: {
            status: '201 Created',
            body: '{\n  "success": true,\n  "data": {\n    "id": "87600bfd-a0e1-4738-907d-ea323cfb83e1",\n    "merchant_reference": "CMD-2026-000123",\n    "status": "PROCESSING",\n    "amount": "15000",\n    "currency": "XAF",\n    "operator": "MTN_CG",\n    "failure": null,\n    "created_at": "2026-11-18T10:41:02.114Z"\n  },\n  "message": "Paiement initié : en attente de validation par le payeur"\n}',
        },
    },
    {
        id: 'get',
        method: 'GET',
        path: '/payment/collections/{id}',
        title: 'Consulter un paiement',
        description:
            "Renvoie un paiement de votre application. Interrogez cette route toutes les 5 à 10 secondes "
            + "jusqu'à un statut final (SUCCESSFUL, FAILED ou EXPIRED). Pour être prévenu sans interroger, configurez un webhook.",
        authenticated: true,
        paramsTitle: 'Paramètre de chemin',
        params: [
            { name: 'id', type: 'uuid', required: true, description: 'Identifiant LupétoPay renvoyé à la création du paiement.' },
        ],
        examplePath: '/payment/collections/87600bfd-a0e1-4738-907d-ea323cfb83e1',
        response: {
            status: '200 OK',
            body: '{\n  "success": true,\n  "data": {\n    "id": "87600bfd-a0e1-4738-907d-ea323cfb83e1",\n    "status": "SUCCESSFUL",\n    "amount": "15000",\n    "currency": "XAF",\n    "operator_transaction_id": "1276714859",\n    "completed_at": "2026-11-18T10:41:19.502Z"\n  },\n  "message": "Paiement récupéré"\n}',
        },
    },
    {
        id: 'list',
        method: 'GET',
        path: '/payment/collections',
        title: 'Lister les paiements',
        description: "Liste paginée des paiements de votre application, du plus récent au plus ancien.",
        authenticated: true,
        paramsTitle: 'Paramètres de requête',
        params: [
            { name: 'status', type: 'string', required: false, description: 'PENDING, PROCESSING, SUCCESSFUL, FAILED ou EXPIRED.' },
            { name: 'page', type: 'entier', required: false, description: 'Numéro de page (1 par défaut).' },
            { name: 'page_size', type: 'entier', required: false, description: 'Taille de page (20 par défaut, 100 max).' },
        ],
        examplePath: '/payment/collections?status=SUCCESSFUL&page=1&page_size=20',
        response: {
            status: '200 OK',
            body: '{\n  "success": true,\n  "data": {\n    "items": [ { "id": "...", "status": "SUCCESSFUL" } ],\n    "page": 1,\n    "page_size": 20,\n    "total": 42\n  },\n  "message": "Paiements récupérés"\n}',
        },
    },
]

export interface OperatorDoc {
    code: string
    name: string
    country: string
    currency: string
    available: boolean
}

/** Valeurs acceptées par le champ `operator` de POST /payment/collections. */
export const OPERATOR_DOCS: OperatorDoc[] = [
    { code: 'MTN_CG', name: 'MTN Mobile Money', country: 'Congo (+242), numéros 06…', currency: 'XAF', available: true },
    { code: 'AIRTEL_CG', name: 'Airtel Money', country: 'Congo (+242), numéros 05… / 04…', currency: 'XAF', available: false },
]

export interface PaymentStatusDoc {
    status: PaymentStatus
    final: boolean
    description: string
}

export const PAYMENT_STATUS_DOCS: PaymentStatusDoc[] = [
    { status: 'PENDING', final: false, description: "Enregistré, pas encore transmis à l'opérateur (retransmis automatiquement)." },
    { status: 'PROCESSING', final: false, description: 'Transmis : en attente de la validation du payeur sur son téléphone.' },
    { status: 'SUCCESSFUL', final: true, description: "Paiement confirmé par l'opérateur." },
    { status: 'FAILED', final: true, description: 'Refusé ou impossible. Le motif est dans failure (code et reason lisible).' },
    { status: 'EXPIRED', final: true, description: "Aucune réponse finale de l'opérateur dans les 30 minutes." },
]

export interface ApiErrorDoc {
    http: string
    code: string
    description: string
}

export const API_ERRORS: ApiErrorDoc[] = [
    { http: '400', code: 'VALIDATION_ERROR', description: 'Corps absent ou champ invalide.' },
    { http: '400', code: 'INVALID_AMOUNT', description: 'Montant absent, nul, négatif ou non entier.' },
    { http: '400', code: 'INVALID_MSISDN', description: 'Numéro du payeur absent ou mal formé.' },
    { http: '400', code: 'INVALID_REFERENCE', description: 'merchant_reference absente ou avec des caractères non autorisés.' },
    { http: '400', code: 'INVALID_ENCODING', description: 'Texte non encodé en UTF-8.' },
    { http: '401', code: 'UNAUTHORIZED', description: 'Token absent, invalide ou expiré.' },
    { http: '401', code: 'API_KEY_REVOKED', description: 'Clé API révoquée ou expirée depuis la délivrance du token.' },
    { http: '403', code: 'APPLICATION_DISABLED', description: 'Application suspendue ou désactivée.' },
    { http: '403', code: 'APPLICATION_NOT_IN_PRODUCTION', description: "Clé de production sur une application qui n'est pas en production." },
    { http: '403', code: 'WORKSPACE_SUSPENDED', description: 'Workspace suspendu par LupétoPay : contactez le support.' },
    { http: '403', code: 'IP_NOT_ALLOWED', description: "Adresse IP de l'appelant absente de la whitelist de l'application." },
    { http: '404', code: 'PAYMENT_NOT_FOUND', description: "Paiement inconnu, ou d'une autre application / environnement." },
    { http: '409', code: 'DUPLICATE_REFERENCE', description: 'Référence déjà utilisée pour un paiement différent.' },
    { http: '422', code: 'OPERATOR_NOT_SUPPORTED', description: 'Opérateur pas encore disponible (ex. Airtel).' },
    { http: '503', code: 'SERVICE_UNAVAILABLE', description: 'Indisponibilité momentanée : réessayez avec la même référence.' },
]

export const SANDBOX_NUMBERS: { msisdn: string; result: string }[] = [
    { msisdn: '242069371929', result: 'SUCCESSFUL' },
    { msisdn: '46733123450', result: 'FAILED (INTERNAL_PROCESSING_ERROR)' },
]
