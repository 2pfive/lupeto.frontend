/**
 * Génération et téléchargement du fichier d'identifiants API.
 *
 * La clé secrète n'est renvoyée par l'API qu'au moment de la création :
 * ce fichier est la seule occasion pour le marchand de la conserver.
 */

export interface ApiKeyCredentials {
    applicationName?: string
    applicationCode?: string
    credentialName?: string
    environment?: string
    baseUrl?: string
    publicKey: string
    secretKey: string
    /** `null` = n'expire jamais. Omis = information indisponible, ligne masquée. */
    expiresAt?: string | null
}

const LABEL_WIDTH = 20
const SEPARATOR = '-'.repeat(60)

function line(label: string, value: string) {
    return `${label.padEnd(LABEL_WIDTH)}: ${value}`
}

function formatDate(value: string) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })
}

function slugify(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
}

export function buildCredentialsFileName(credentials: ApiKeyCredentials) {
    const slug = slugify(credentials.applicationCode || credentials.credentialName || '')
    const day = new Date().toISOString().slice(0, 10)
    return slug
        ? `lupetopay-credentials-${slug}-${day}.txt`
        : `lupetopay-credentials-${day}.txt`
}

export function buildCredentialsFile(credentials: ApiKeyCredentials) {
    const header: string[] = []

    if (credentials.applicationName) header.push(line('Application', credentials.applicationName))
    if (credentials.applicationCode) header.push(line('Code application', credentials.applicationCode))
    if (credentials.credentialName) header.push(line('Nom du credential', credentials.credentialName))
    if (credentials.environment) header.push(line('Environnement', credentials.environment))
    if (credentials.baseUrl) header.push(line('Base URL', credentials.baseUrl))
    header.push(line('Généré le', formatDate(new Date().toISOString())))

    if (credentials.expiresAt !== undefined) {
        header.push(line(
            'Expiration',
            credentials.expiresAt ? formatDate(credentials.expiresAt) : "N'expire jamais"
        ))
    }

    const lines = [
        'LUPETOPAY - IDENTIFIANTS API',
        SEPARATOR,
        '',
        ...header,
        '',
        SEPARATOR,
        'CLÉ PUBLIQUE (PUBLIC KEY)',
        credentials.publicKey,
        '',
        'CLÉ SECRÈTE (SECRET KEY)',
        credentials.secretKey,
        SEPARATOR,
        '',
        "Ces identifiants ne sont affichés qu'une seule fois.",
        'Conservez ce fichier dans un environnement sécurisé et ne le',
        'partagez jamais publiquement (dépôt Git, e-mail, ticket...).',
        '',
    ]

    // CRLF : le fichier est majoritairement ouvert depuis un poste Windows.
    return lines.join('\r\n')
}

/**
 * Déclenche le téléchargement du fichier d'identifiants.
 * Le BOM UTF-8 évite les accents cassés dans les éditeurs Windows.
 */
export function downloadCredentials(credentials: ApiKeyCredentials) {
    const blob = new Blob(
        ['\ufeff', buildCredentialsFile(credentials)],
        { type: 'text/plain;charset=utf-8' }
    )
    const url = URL.createObjectURL(blob)

    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = buildCredentialsFileName(credentials)
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    URL.revokeObjectURL(url)
}
