import { reactive } from 'vue'
import type { Environnement } from './merchantApps'

export type ApiKeyStatus = 'active' | 'revoked' | 'expired'

export interface ApiKey {
    id: number | string
    environnement: Environnement
    status: ApiKeyStatus
    maskedKey: string
    fullKey: string
    creeLe: string
    creeLeTs: number
    derniereUtilisation: string
    /** Horodatage de la dernière utilisation, 0 si jamais utilisée. */
    derniereUtilisationTs?: number
    expireLe?: string
}

export const apiKeyEnvLabel: Record<Environnement, string> = {
    PRODUCTION: 'Production (Live)',
    SANDBOX: 'Sandbox (Test)',
}

export const apiKeyStatusTheme: Record<ApiKeyStatus, { color: 'success' | 'error' | 'warning'; label: string }> = {
    active: { color: 'success', label: 'Active' },
    revoked: { color: 'error', label: 'Révoquée' },
    expired: { color: 'warning', label: 'Expirée' },
}

export type RedirectType = 'succes' | 'annulation' | 'echec'

export interface RedirectUrl {
    id: number | string
    url: string
    type: RedirectType
}

export interface WhitelistIp {
    id: number | string
    ip: string
    label: string
}

export const redirectTypeTheme: Record<RedirectType, { color: 'success' | 'neutral' | 'error'; label: string }> = {
    succes: { color: 'success', label: 'Succès' },
    annulation: { color: 'neutral', label: 'Annulation' },
    echec: { color: 'error', label: 'Échec' },
}

export const apiKeysByApp: Record<number, ApiKey[]> = reactive({
    0: [
        { id: 0, environnement: 'PRODUCTION', status: 'active', maskedKey: 'pk_live_51H7...8f2a3b7e9d6c', fullKey: 'pk_live_51H7a9K2mZ4qR8vN3xT6cW1sB0dY5uL8f2a3b7e9d6c', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: "Aujourd'hui à 09:45" },
        { id: 1, environnement: 'SANDBOX', status: 'active', maskedKey: 'pk_test_51H7...2d4e6f7a9b8c', fullKey: 'pk_test_51H7a9K2mZ4qR8vN3xT6cW1sB0dY5u2d4e6f7a9b8c', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: 'Hier à 16:20' },
        { id: 2, environnement: 'PRODUCTION', status: 'active', maskedKey: 'pk_live_20A3...1x9y8z7w6v5u', fullKey: 'pk_live_20A3f8H1cJ4nQ7sU0wZ3bE1x9y8z7w6v5u', creeLe: '2 Sept. 2025', creeLeTs: 20250902, derniereUtilisation: '18 Janv. 2026 à 09:00' },
    ],
    1: [
        { id: 0, environnement: 'SANDBOX', status: 'active', maskedKey: 'pk_test_38R2...5c9d1e3f7a2b', fullKey: 'pk_test_38R2n7J4kX1pQ6wM9zV0yH3gF5c9d1e3f7a2b', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: "Aujourd'hui à 08:10" },
    ],
    2: [
        { id: 0, environnement: 'PRODUCTION', status: 'active', maskedKey: 'pk_live_92T5...4a7b8c1d2e3f', fullKey: 'pk_live_92T5v3B6nK8jL1oP4rS7tU0wX4a7b8c1d2e3f', creeLe: '3 Févr. 2026', creeLeTs: 20260203, derniereUtilisation: "Aujourd'hui à 11:02" },
        { id: 1, environnement: 'PRODUCTION', status: 'revoked', maskedKey: 'pk_live_77M1...0v9u8t7s6r5q', fullKey: 'pk_live_77M1d4F7gK0nR3tV6xA9c0v9u8t7s6r5q', creeLe: '10 Nov. 2025', creeLeTs: 20251110, derniereUtilisation: '3 Févr. 2026 à 13:50' },
    ],
    3: [
        { id: 0, environnement: 'PRODUCTION', status: 'expired', maskedKey: 'pk_live_14D8...9e0f1a2b3c4d', fullKey: 'pk_live_14D8h5G2jN7mQ0sV3xY6bC9e0f1a2b3c4d', creeLe: '22 Mars 2026', creeLeTs: 20260322, derniereUtilisation: '12 Juil. 2026 à 11:05', expireLe: '12 Juil. 2026' },
    ],
    4: [
        { id: 0, environnement: 'SANDBOX', status: 'active', maskedKey: 'pk_test_67F3...3b4c5d6e7f8a', fullKey: 'pk_test_67F3k9L2pR5tW8zA1dG4jM3b4c5d6e7f8a', creeLe: '22 Mars 2026', creeLeTs: 20260322, derniereUtilisation: '12 Juil. 2026 à 11:10' },
    ],
    5: [],
    6: [],
    7: [
        { id: 0, environnement: 'PRODUCTION', status: 'active', maskedKey: 'pk_live_20Q6...6f7a8b9c0d1e', fullKey: 'pk_live_20Q6m4N7pT1vX5bE8hJ2kR6f7a8b9c0d1e', creeLe: '2 Juin 2026', creeLeTs: 20260602, derniereUtilisation: "Aujourd'hui à 07:30" },
    ],
})

const envDisplayOrder: Environnement[] = ['PRODUCTION', 'SANDBOX']

export function latestApiKeysFor(appId: number): ApiKey[] {
    const all = apiKeysByApp[appId] ?? []
    const latestByEnv = new Map<Environnement, ApiKey>()
    for (const key of all) {
        const current = latestByEnv.get(key.environnement)
        if (!current || key.creeLeTs > current.creeLeTs) {
            latestByEnv.set(key.environnement, key)
        }
    }
    return envDisplayOrder
        .map(env => latestByEnv.get(env))
        .filter((key): key is ApiKey => !!key)
}

const redirectSuffixes: { path: string; type: RedirectType }[] = [
    { path: 'success', type: 'succes' },
    { path: 'cancel', type: 'annulation' },
    { path: 'failure', type: 'echec' },
]

function buildRedirectUrls(domain: string): RedirectUrl[] {
    return redirectSuffixes.map((entry, index) => ({ id: index, url: `https://${domain}/${entry.path}`, type: entry.type }))
}

export const redirectUrlsByApp: Record<number, RedirectUrl[]> = reactive({
    0: buildRedirectUrls('congoshop.cg'),
    1: buildRedirectUrls('sandbox.congoshop.cg'),
    2: buildRedirectUrls('telcorecharge.cg'),
    3: buildRedirectUrls('marchedigital.ci'),
    4: buildRedirectUrls('sandbox.marchedigital.ci'),
    5: buildRedirectUrls('paycollect.cg'),
    6: buildRedirectUrls('ecole-edu.cg'),
    7: buildRedirectUrls('fastdelivery.cg'),
})

export interface ActivityEntry {
    id: number | string
    group: string
    icon: string
    title: string
    time: string
    author: string
    role: 'Admin' | 'Client'
}

export const activityByApp: Record<number, ActivityEntry[]> = {
    0: [
        { id: 0, group: "Aujourd'hui", icon: 'KeyRound', title: 'Clé API régénérée (Production)', time: '10:25', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 1, group: 'Hier', icon: 'Webhook', title: 'Webhook modifié', time: '16:40', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 2, group: 'Il y a 3 jours', icon: 'Link', title: 'URL de redirection ajoutée', time: '14:22', author: 'Isaac AKEBE', role: 'Client' },
        { id: 3, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '09:15', author: 'Isaac AKEBE', role: 'Client' },
    ],
    1: [
        { id: 0, group: "Aujourd'hui", icon: 'KeyRound', title: 'Clé API régénérée (Sandbox)', time: '08:10', author: 'Isaac AKEBE', role: 'Client' },
        { id: 1, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '10:20', author: 'Isaac AKEBE', role: 'Client' },
    ],
    2: [
        { id: 0, group: "Aujourd'hui", icon: 'Webhook', title: 'Webhook modifié', time: '11:02', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 1, group: 'Hier', icon: 'KeyRound', title: 'Clé API régénérée (Production)', time: '13:50', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 2, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '14:02', author: 'Rigi ITOUA', role: 'Admin' },
    ],
    3: [
        { id: 0, group: 'Il y a 3 jours', icon: 'PauseCircle', title: 'Application suspendue', time: '11:05', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 1, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '09:30', author: 'Joseph MOUAYA', role: 'Client' },
    ],
    4: [
        { id: 0, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '09:35', author: 'Joseph MOUAYA', role: 'Client' },
    ],
    5: [
        { id: 0, group: 'Il y a 7 jours', icon: 'Power', title: 'Application désactivée', time: '08:20', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 1, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '16:45', author: 'Rigi ITOUA', role: 'Admin' },
    ],
    6: [
        { id: 0, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '11:00', author: 'Isaac AKEBE', role: 'Client' },
    ],
    7: [
        { id: 0, group: 'Hier', icon: 'Link', title: 'URL de redirection ajoutée', time: '07:30', author: 'Rigi ITOUA', role: 'Admin' },
        { id: 1, group: 'Il y a 7 jours', icon: 'SquarePlus', title: 'Application créée', time: '08:50', author: 'Rigi ITOUA', role: 'Admin' },
    ],
}

export interface JournalEntry {
    id: number | string
    dateHeure: string
    utilisateur: string
    action: string
    type: 'ADMIN' | 'CLIENT'
    ip: string
}

export const journalByApp: Record<number, JournalEntry[]> = {
    0: [
        { id: 0, dateHeure: '18/01/2026 10:25:30', utilisateur: 'Rigi ITOUA', action: 'Clé API régénérée', type: 'ADMIN', ip: '41.XXX.XX.15' },
        { id: 1, dateHeure: '17/01/2026 16:40:22', utilisateur: 'Rigi ITOUA', action: 'Webhook modifié', type: 'ADMIN', ip: '41.XXX.XX.15' },
        { id: 2, dateHeure: '15/01/2026 14:22:10', utilisateur: 'Isaac AKEBE', action: 'URL de redirection ajoutée', type: 'CLIENT', ip: '197.XXX.XX.10' },
        { id: 3, dateHeure: '11/01/2026 11:08:45', utilisateur: 'Isaac AKEBE', action: 'IP autorisée ajoutée', type: 'CLIENT', ip: '197.XXX.XX.10' },
        { id: 4, dateHeure: '11/01/2026 09:15:33', utilisateur: 'Isaac AKEBE', action: 'Application créée', type: 'CLIENT', ip: '197.XXX.XX.10' },
    ],
    1: [
        { id: 0, dateHeure: '18/01/2026 08:10:15', utilisateur: 'Isaac AKEBE', action: 'Clé API régénérée', type: 'CLIENT', ip: '41.XXX.XX.15' },
        { id: 1, dateHeure: '18/01/2026 10:20:00', utilisateur: 'Isaac AKEBE', action: 'Application créée', type: 'CLIENT', ip: '41.XXX.XX.15' },
    ],
    2: [
        { id: 0, dateHeure: '03/02/2026 11:02:40', utilisateur: 'Rigi ITOUA', action: 'Webhook modifié', type: 'ADMIN', ip: '102.XXX.XX.44' },
        { id: 1, dateHeure: '02/02/2026 13:50:12', utilisateur: 'Rigi ITOUA', action: 'Clé API régénérée', type: 'ADMIN', ip: '102.XXX.XX.44' },
        { id: 2, dateHeure: '27/01/2026 14:02:05', utilisateur: 'Rigi ITOUA', action: 'Application créée', type: 'ADMIN', ip: '102.XXX.XX.44' },
    ],
    3: [
        { id: 0, dateHeure: '12/07/2026 11:05:18', utilisateur: 'Rigi ITOUA', action: 'Application suspendue', type: 'ADMIN', ip: '105.XXX.XX.12' },
        { id: 1, dateHeure: '22/03/2026 09:30:00', utilisateur: 'Joseph MOUAYA', action: 'Application créée', type: 'CLIENT', ip: '105.XXX.XX.12' },
    ],
    4: [
        { id: 0, dateHeure: '22/03/2026 09:35:00', utilisateur: 'Joseph MOUAYA', action: 'Application créée', type: 'CLIENT', ip: '105.XXX.XX.12' },
    ],
    5: [
        { id: 0, dateHeure: '28/06/2026 08:20:44', utilisateur: 'Rigi ITOUA', action: 'Application désactivée', type: 'ADMIN', ip: '196.XXX.XX.60' },
        { id: 1, dateHeure: '05/04/2026 16:45:00', utilisateur: 'Rigi ITOUA', action: 'Application créée', type: 'ADMIN', ip: '196.XXX.XX.60' },
    ],
    6: [
        { id: 0, dateHeure: '14/05/2026 11:00:00', utilisateur: 'Isaac AKEBE', action: 'Application créée', type: 'CLIENT', ip: '196.XXX.XX.60' },
    ],
    7: [
        { id: 0, dateHeure: '24/07/2026 07:30:20', utilisateur: 'Rigi ITOUA', action: 'URL de redirection ajoutée', type: 'ADMIN', ip: '154.XXX.XX.80' },
        { id: 1, dateHeure: '02/06/2026 08:50:00', utilisateur: 'Rigi ITOUA', action: 'Application créée', type: 'ADMIN', ip: '154.XXX.XX.80' },
    ],
}

export function activityTargetRoute(text: string): { name: string } | null {
    if (text.includes('Clé API')) return { name: 'api-keys' }
    if (text.includes('URL de redirection')) return { name: 'redirect-urls' }
    if (text.includes('IP autorisée')) return { name: 'whitelist-ips' }
    return null
}

function randomSegment(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let out = ''
    for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
    return out
}

export function generateSandboxKeyPair(): { publicKey: string; secretKey: string } {
    return {
        publicKey: `pk_test_${randomSegment(32)}`,
        secretKey: `sk_test_${randomSegment(32)}`,
    }
}

export const whitelistIpsByApp: Record<number, WhitelistIp[]> = reactive({
    0: [
        { id: 0, ip: '41.XXX.XX.15', label: 'Serveur Production' },
        { id: 1, ip: '41.XXX.XX.27', label: 'Serveur Backup' },
        { id: 2, ip: '197.XXX.XX.10', label: 'Office' },
        { id: 3, ip: '154.XXX.XX.33', label: 'Monitoring' },
    ],
    1: [
        { id: 0, ip: '41.XXX.XX.15', label: 'Poste de développement' },
    ],
    2: [
        { id: 0, ip: '102.XXX.XX.44', label: 'Serveur Production' },
        { id: 1, ip: '102.XXX.XX.45', label: 'Serveur Backup' },
    ],
    3: [
        { id: 0, ip: '105.XXX.XX.12', label: 'Serveur Production' },
    ],
    4: [
        { id: 0, ip: '105.XXX.XX.12', label: 'Poste de développement' },
    ],
    5: [],
    6: [
        { id: 0, ip: '196.XXX.XX.60', label: 'Serveur Production' },
    ],
    7: [
        { id: 0, ip: '154.XXX.XX.80', label: 'Serveur Production' },
        { id: 1, ip: '154.XXX.XX.81', label: 'Serveur Backup' },
    ],
})
