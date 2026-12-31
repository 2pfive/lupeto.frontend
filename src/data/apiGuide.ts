/**
 * Contenu rédactionnel du « Guide d'intégration » (page /dashboard/documentation/guide).
 * Il reprend le PDF « LupetoPay_API_Paiement_v1 » ; les endpoints, erreurs et
 * statuts viennent de apiDocs.ts pour rester cohérents avec la page de référence.
 * Les segments entre `accents graves` sont rendus en code.
 */

import { OPERATOR_DOCS } from './apiDocs'

export interface GuideSectionMeta {
    id: string
    title: string
}

export const GUIDE_SECTIONS: GuideSectionMeta[] = [
    { id: 'guide-intro', title: 'Introduction' },
    { id: 'guide-environnements', title: 'Opérateurs et environnements' },
    { id: 'guide-auth', title: '1. Authentification' },
    { id: 'guide-creer', title: '2. Créer un paiement' },
    { id: 'guide-consulter', title: '3. Consulter les paiements' },
    { id: 'guide-objet', title: "4. L'objet Paiement et ses statuts" },
    { id: 'guide-webhooks', title: '5. Webhooks' },
    { id: 'guide-idempotence', title: '6. Idempotence et nouvelles tentatives' },
    { id: 'guide-erreurs', title: '7. Erreurs' },
    { id: 'guide-sandbox', title: '8. Tester en sandbox' },
    { id: 'guide-exemple', title: '9. Exemple complet' },
    { id: 'guide-pratiques', title: '10. Bonnes pratiques' },
]

export const INTRO_TEXT = [
    "L'API LupétoPay permet à votre serveur d'encaisser des paiements Mobile Money. Vous envoyez une demande de paiement "
    + "(collecte) pour un montant et un numéro de téléphone. Le payeur reçoit une notification de son opérateur et valide "
    + "le paiement sur son téléphone avec son code secret. Vous suivez ensuite le statut du paiement jusqu'à son issue.",
]

export const ASYNC_NOTICE =
    "Le traitement est asynchrone. Une réponse réussie à la création signifie que la demande a été transmise à l'opérateur, "
    + "pas que le client a payé. Seul le statut `SUCCESSFUL` confirme l'encaissement."

export const INTEGRATION_STEPS: string[][] = [
    ['1', "Créer une application marchande et une clé API dans le dashboard LupétoPay (clé publique + secret).", 'Dashboard'],
    ['2', "Générer un token de paiement valable 15 minutes en échangeant la clé et le secret.", '`POST /auth/api-keys/token`'],
    ['3', 'Créer la demande de paiement avec le montant, le numéro du payeur et votre référence.', '`POST /payment/collections`'],
    ['4', "Le payeur valide sur son téléphone (USSD / notification de l'opérateur).", '—'],
    ['5', 'Consulter le paiement jusqu\'à un statut final (`SUCCESSFUL`, `FAILED` ou `EXPIRED`).', '`GET /payment/collections/{id}`'],
]

export const OPERATORS: string[][] = OPERATOR_DOCS.map((operator) => [
    operator.name,
    '`' + operator.code + '`',
    operator.country,
    operator.currency,
    operator.available ? 'Disponible' : 'Bientôt disponible',
])

export const ENVIRONMENTS: string[][] = [
    ['Préfixe de la clé', '`LPSDX-…`', '`LPPRD-…`'],
    ['Argent réel', 'Non. Paiements simulés sur la sandbox de l\'opérateur.', 'Oui'],
    ['Prérequis', "Aucun, disponible dès la création de l'application.", 'Dossier KYC validé et application passée en production dans le dashboard.'],
    ['Visibilité', 'Une clé sandbox ne voit que les paiements sandbox.', 'Une clé de production ne voit que les paiements de production.'],
]

export const ENVIRONMENTS_NOTE =
    "Il n'y a qu'une URL de base : c'est la clé utilisée qui détermine si le paiement est réel ou simulé."

export const AUTH_TEXT =
    "L'API s'appelle uniquement depuis votre serveur. Votre secret ne doit jamais apparaître dans une application mobile, "
    + "un site web ou un dépôt de code."

export const AUTH_USAGE = [
    "L'ancienne route `POST /auth/api-keys/verify` reste disponible et renvoie la même réponse : les intégrations existantes n'ont pas besoin d'être modifiées.",
    "Le token est valable 15 minutes : gardez-le en cache côté serveur et redemandez-en un à l'expiration (réponse `401`). Un token issu d'une clé révoquée est refusé immédiatement.",
    'Une application suspendue ou désactivée reçoit `403 APPLICATION_DISABLED`, même avec un token valide.',
    "Une clé de production ne fonctionne que si l'application est passée en production (sinon `403 APPLICATION_NOT_IN_PRODUCTION`).",
    "Whitelist IP : en production, seules les adresses (ou plages CIDR) déclarées dans l'application peuvent appeler l'API, sinon `403 IP_NOT_ALLOWED` (une whitelist vide refuse tout). En sandbox, elle n'est appliquée que si vous en avez défini une. Une modification peut prendre jusqu'à une minute.",
]

export const CREATE_RESPONSES: string[][] = [
    ['`201 Created`', 'Paiement créé et transmis à l\'opérateur. Le statut est en général `PROCESSING` : le payeur doit valider sur son téléphone.'],
    ['`200 OK`', 'Une demande avec la même `merchant_reference` et le même montant existe déjà : le paiement existant est renvoyé, rien n\'est débité une seconde fois.'],
    ['`400`', 'Requête invalide (champ manquant ou mal formé). Voir le `code` d\'erreur.'],
    ['`401` / `403`', "Token absent, invalide ou expiré, ou application non autorisée."],
    ['`409`', '`DUPLICATE_REFERENCE` : cette référence a déjà servi pour un paiement d\'un autre montant ou d\'une autre devise.'],
    ['`422`', "L'opérateur ne peut pas traiter la demande (opérateur indisponible, numéro non rattaché à un opérateur…). Le paiement est enregistré au statut `FAILED` et renvoyé dans `data`."],
]

export const PAYMENT_FIELDS: string[][] = [
    ['`id`', 'Identifiant LupétoPay du paiement (UUID). Conservez-le pour vos consultations.'],
    ['`merchant_reference`', 'Votre référence, telle qu\'envoyée à la création.'],
    ['`status`', 'Statut courant (voir le tableau ci-dessous).'],
    ['`amount` / `currency`', 'Montant (chaîne de chiffres) et devise.'],
    ['`payer.msisdn`', 'Numéro du payeur, normalisé au format international sans « + ».'],
    ['`operator`', "Opérateur qui a traité la demande (`MTN_CG`…). `null` si aucun n'a pu être déterminé."],
    ['`failure`', '`null`, ou `{ "code", "reason", "operator_reason" }` en cas d\'échec ou d\'expiration : `code` stable pour votre programme, `reason` motif lisible en français, `operator_reason` texte brut de l\'opérateur (souvent `null`).'],
    ['`operator_transaction_id`', "Référence de la transaction chez l'opérateur. Utile en cas de réclamation."],
    ['`environment`', '`SANDBOX` ou `PRODUCTION`, selon la clé utilisée.'],
    ['`created_at` / `completed_at`', "Date de création, et date d'atteinte d'un statut final (`null` tant que le paiement est en cours)."],
]

export const STATUS_NOTICE =
    "Si votre application a une URL de webhook, LupétoPay vous notifie à la fin de chaque paiement (voir « Webhooks » ci-dessous). "
    + "Sans webhook, ou en secours, consultez `GET /payment/collections/{id}` toutes les 5 à 10 secondes pendant les premières "
    + "minutes, puis à intervalle plus long. Un paiement à un statut final ne change plus. "
    + "Ne livrez jamais une commande avant le statut `SUCCESSFUL`."

export const IDEMPOTENCE_TEXT =
    "La `merchant_reference` identifie votre demande de façon unique pour votre application. Si un appel de création échoue "
    + "côté réseau (timeout, connexion coupée), renvoyez exactement la même requête avec la même référence :"

export const IDEMPOTENCE_RULES = [
    'même référence, même montant et même devise : LupétoPay renvoie le paiement existant (`200`) sans débiter une seconde fois le payeur ;',
    'même référence avec un montant ou une devise différents : refus `409 DUPLICATE_REFERENCE` ;',
    'pour une nouvelle tentative après un échec définitif (`FAILED`, `EXPIRED`), utilisez une nouvelle référence.',
]

export const ERROR_TEXT =
    "En cas d'erreur, la réponse a toujours la même forme. Le champ `code` est stable et destiné à votre code. "
    + "Le champ `message` est rédigé en français et destiné aux humains."

export const ERROR_EXAMPLE = '{\n  "success": false,\n  "data": null,\n  "message": "payer.msisdn invalide",\n  "code": "INVALID_MSISDN"\n}'

export const FAILURE_TEXT =
    "Quand un paiement termine en `FAILED` ou `EXPIRED`, l'objet `failure` explique pourquoi : `code` reprend le motif de "
    + "l'opérateur lorsqu'il en fournit un (`APPROVAL_REJECTED`, `NOT_ENOUGH_FUNDS`, `INTERNAL_PROCESSING_ERROR`…), `reason` "
    + "en donne une explication lisible, par exemple « Solde insuffisant sur le compte du payeur. ». `EXPIRED` indique l'absence "
    + "de réponse finale dans le délai imparti. Le `message` de la réponse reprend aussi ce motif : « Paiement échoué : … ». "
    + "Basez votre logique sur `code` et affichez `reason` à votre client ; conservez les deux pour le support."

export const SANDBOX_TEXT =
    "Avec une clé `LPSDX-…`, les paiements sont simulés sur la sandbox de l'opérateur. Aucun argent ne circule et aucune "
    + "notification n'est envoyée sur un vrai téléphone. Le paiement évolue seul vers son statut final, en général en moins de 30 secondes."

export const SANDBOX_NOTICE =
    "La sandbox MTN ne traite que des montants en euros : LupétoPay convertit automatiquement la devise pour les tests. "
    + "Envoyez vos montants en XAF, comme en production. La réponse de l'API reste en XAF."

export const FULL_EXAMPLE_TEXT =
    "Cet exemple met le token en cache, crée un paiement idempotent puis suit son statut jusqu'à son issue."

export const FULL_EXAMPLE = `const BASE_URL = process.env.LUPETOPAY_BASE_URL;  // ex: https://<domaine>/api/v1
const KEY = process.env.LUPETOPAY_KEY;            // LPSDX-... ou LPPRD-...
const SECRET = process.env.LUPETOPAY_SECRET;      // jamais côté client

let cached = { token: null, expiresAt: 0 };

async function getToken() {
  if (cached.token && Date.now() < cached.expiresAt) return cached.token;
  const res = await fetch(\`\${BASE_URL}/auth/api-keys/token\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: KEY, secret: SECRET }),
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.message);
  // Token valable 15 minutes : on le renouvelle 1 minute avant expiration.
  cached = { token: body.data.token, expiresAt: Date.now() + 14 * 60 * 1000 };
  return cached.token;
}

async function api(method, path, payload) {
  const res = await fetch(\`\${BASE_URL}\${path}\`, {
    method,
    headers: {
      Authorization: \`Bearer \${await getToken()}\`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const body = await res.json();
  if (!res.ok) throw Object.assign(new Error(body.message), { code: body.code, status: res.status });
  return body.data;
}

async function payOrder(order) {
  // La référence de la commande sert de clé d'idempotence : un rejeu ne débite pas deux fois.
  let payment = await api("POST", "/payment/collections", {
    amount: order.total,
    currency: "XAF",                  // facultatif (XAF par défaut)
    payer: {
      msisdn: order.phone,
      first_name: order.firstName,    // facultatif, recommandé en production
      last_name: order.lastName,      // facultatif, recommandé en production
      email: order.email,             // facultatif, recommandé en production
    },
    merchant_reference: \`CMD-\${order.id}\`,
    operator: "MTN_CG",               // facultatif : déduit du numéro s'il est absent
    description: \`Commande #\${order.id}\`,   // facultatif
    metadata: { customer_id: order.customerId },   // facultatif
  });

  const FINAL = ["SUCCESSFUL", "FAILED", "EXPIRED"];
  const deadline = Date.now() + 10 * 60 * 1000;
  while (!FINAL.includes(payment.status) && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 5000));
    payment = await api("GET", \`/payment/collections/\${payment.id}\`);
  }
  return payment; // livrer uniquement si payment.status === "SUCCESSFUL"
}`

export const BEST_PRACTICES = [
    "Appelez l'API depuis votre serveur uniquement : elle n'accepte pas les appels directs depuis un navigateur.",
    "Conservez l'`id` LupétoPay et votre `merchant_reference` pour chaque commande.",
    "Après une erreur réseau ou une réponse `5xx`, réessayez avec la même référence. N'en générez jamais une nouvelle pour la même commande.",
    "Ne considérez une commande payée qu'au statut `SUCCESSFUL`.",
    "Faites vos tests en sandbox avant de demander le passage en production depuis le dashboard (dossier KYC validé requis).",
    'Envoyez vos corps de requête en UTF-8 : les accents mal encodés sont refusés (`INVALID_ENCODING`).',
]


export const WEBHOOK_TEXT =
    "Renseignez l'**URL de webhook** de votre application : à la fin de chaque paiement, LupétoPay envoie une requête `POST` JSON "
    + "à cette adresse. Trois événements existent : `payment.completed` (réussi), `payment.failed` (échoué) et `payment.expired` (expiré). "
    + "Votre serveur doit répondre `2xx` dans les 10 secondes ; sinon l'envoi est retenté 5 fois (après 30 s, 2 min, 10 min, 1 h puis 6 h)."

export const WEBHOOK_EXAMPLE = `{
  "id": "5b6f0c9e-3f0a-4d9e-9c1b-0d7c1d2a8f11",
  "type": "payment.failed",
  "created_at": "2026-12-12T09:30:12.000Z",
  "data": {
    "id": "d31686d8-5100-4a32-adc9-934f6f7f7285",
    "merchant_reference": "CMD-2026-0042",
    "status": "FAILED",
    "amount": "15000",
    "currency": "XAF",
    "failure": { "code": "INSUFFICIENT_FUNDS", "reason": "Solde insuffisant sur le compte du payeur.", "operator_reason": null },
    "environment": "PRODUCTION"
  }
}`

export const WEBHOOK_HEADERS: string[][] = [
    ['`LupetoPay-Event`', "Type de l'événement (`payment.completed`…)."],
    ['`LupetoPay-Delivery`', "Identifiant de l'envoi, identique à `id` dans le corps. Les retentatives le conservent : utilisez-le pour ignorer un doublon."],
    ['`LupetoPay-Signature`', '`t=<horodatage>,v1=<signature>` : HMAC-SHA256 en hexadécimal de `<horodatage>.<corps brut>`, avec le secret de signature de votre application.'],
]

export const WEBHOOK_VERIFY = `const crypto = require('crypto');

// Express : utilisez le corps BRUT (express.raw), pas le JSON déjà parsé.
function verify(rawBody, header, secret) {
  const { t, v1 } = Object.fromEntries(header.split(',').map((p) => p.split('=')));
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;   // trop ancien : rejeu possible
  const expected = crypto.createHmac('sha256', secret).update(t + '.' + rawBody).digest('hex');
  return v1.length === expected.length && crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
}`

export const WEBHOOK_RULES = [
    "le **secret de signature** (`whsec_…`) se lit et se régénère dans les détails de l'application ; ne le versionnez pas ;",
    'en production, l\'URL doit être en **https** et publique : les adresses internes (localhost, réseau privé) sont refusées ;',
    'les redirections ne sont pas suivies ;',
    "un événement peut arriver plusieurs fois et dans le désordre : traitez-le de façon idempotente (par `merchant_reference`) ;",
    "répondez vite (`200`) et traitez ensuite : le corps ne contient que le paiement, vous pouvez le confirmer avec `GET /payment/collections/{id}`.",
]
