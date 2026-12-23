/**
 * Exemples de code du site public. Alignés sur la définition de l'API (src/data/apiDocs.ts) :
 * POST /payment/collections, montant entier, référence marchande servant de clé d'idempotence.
 */
export interface CodeSample {
    id: string
    label: string
    file: string
    code: string
}

export const CODE_SAMPLES: CodeSample[] = [
    {
        id: 'node',
        label: 'Node.js',
        file: 'paiement.js',
        code: `// token : obtenu côté serveur via POST /auth/api-keys/token
const res = await fetch(\`\${BASE_URL}/payment/collections\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${token}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    amount: 25000,
    payer: { msisdn: "242069371929" },
    merchant_reference: "CMD-1042",
    description: "Commande #1042",
  }),
});

const { data } = await res.json();
// data.status === "PROCESSING"`,
    },
    {
        id: 'python',
        label: 'Python',
        file: 'paiement.py',
        code: `import requests

# token : obtenu côté serveur via POST /auth/api-keys/token
payment = requests.post(
    f"{BASE_URL}/payment/collections",
    headers={"Authorization": f"Bearer {token}"},
    json={
        "amount": 25000,
        "payer": {"msisdn": "242069371929"},
        "merchant_reference": "CMD-1042",
        "description": "Commande #1042",
    },
).json()["data"]

print(payment["status"])  # PROCESSING`,
    },
    {
        id: 'php',
        label: 'PHP',
        file: 'paiement.php',
        code: `// $token : obtenu côté serveur via POST /auth/api-keys/token
$client = new GuzzleHttp\\Client(['base_uri' => $baseUrl]);

$response = $client->post('payment/collections', [
    'headers' => ['Authorization' => "Bearer {$token}"],
    'json' => [
        'amount' => 25000,
        'payer' => ['msisdn' => '242069371929'],
        'merchant_reference' => 'CMD-1042',
        'description' => 'Commande #1042',
    ],
]);

$payment = json_decode($response->getBody(), true)['data'];`,
    },
    {
        id: 'curl',
        label: 'cURL',
        file: 'terminal',
        code: `curl -X POST "$BASE_URL/payment/collections" \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 25000,
    "payer": { "msisdn": "242069371929" },
    "merchant_reference": "CMD-1042",
    "description": "Commande #1042"
  }'`,
    },
]

export const RESPONSE_SAMPLE = `{
  "success": true,
  "data": {
    "id": "87600bfd-a0e1-4738-907d-ea323cfb83e1",
    "merchant_reference": "CMD-1042",
    "status": "PROCESSING",
    "amount": "25000",
    "currency": "XAF"
  }
}`

const TOKEN = new RegExp([
    /(\/\/.*$|(?<![\w"'$])#.*$)/.source,
    /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)/.source,
    /\b(const|let|await|async|import|from|return|new|true|false|null|print|method)\b/.source,
    /(\$\{?\w+\}?)/.source,
    /\b(\d+)\b/.source,
    /([A-Za-z_][\w]*)(?=\()/.source,
].join('|'), 'gm')

const CLASSES = ['tk-comment', 'tk-string', 'tk-keyword', 'tk-variable', 'tk-number', 'tk-function']

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Coloration minimale, sans dépendance : chaque fragment est échappé avant d'être injecté. */
export function highlight(code: string): string {
    let html = ''
    let last = 0
    for (const match of code.matchAll(TOKEN)) {
        const index = match.index ?? 0
        html += escapeHtml(code.slice(last, index))
        const group = match.slice(1).findIndex((g) => g !== undefined)
        html += `<span class="${CLASSES[group]}">${escapeHtml(match[0])}</span>`
        last = index + match[0].length
    }
    return html + escapeHtml(code.slice(last))
}
