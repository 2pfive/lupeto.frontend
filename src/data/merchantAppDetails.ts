import { reactive } from 'vue'
import type { Environnement } from './merchantApps'

export interface ApiKey {
    id: number
    environnement: Environnement
    active: boolean
    maskedKey: string
    fullKey: string
    creeLe: string
    creeLeTs: number
    derniereUtilisation: string
}

export const apiKeyEnvLabel: Record<Environnement, string> = {
    PRODUCTION: 'Production (Live)',
    SANDBOX: 'Sandbox (Test)',
}

export type RedirectType = 'succes' | 'annulation' | 'echec'

export interface RedirectUrl {
    id: number
    url: string
    type: RedirectType
}

export interface WhitelistIp {
    id: number
    ip: string
    label: string
}

export const redirectTypeTheme: Record<RedirectType, { color: 'success' | 'neutral' | 'error'; label: string }> = {
    succes: { color: 'success', label: 'Succès' },
    annulation: { color: 'neutral', label: 'Annulation' },
    echec: { color: 'error', label: 'Échec' },
}

export const apiKeysByApp: Record<number, ApiKey[]> = {
    0: [
        { id: 0, environnement: 'PRODUCTION', active: true, maskedKey: 'pk_live_51H7...8f2a3b7e9d6c', fullKey: 'pk_live_51H7a9K2mZ4qR8vN3xT6cW1sB0dY5uL8f2a3b7e9d6c', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: "Aujourd'hui à 09:45" },
        { id: 1, environnement: 'SANDBOX', active: true, maskedKey: 'pk_test_51H7...2d4e6f7a9b8c', fullKey: 'pk_test_51H7a9K2mZ4qR8vN3xT6cW1sB0dY5u2d4e6f7a9b8c', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: 'Hier à 16:20' },
        { id: 2, environnement: 'PRODUCTION', active: false, maskedKey: 'pk_live_20A3...1x9y8z7w6v5u', fullKey: 'pk_live_20A3f8H1cJ4nQ7sU0wZ3bE1x9y8z7w6v5u', creeLe: '2 Sept. 2025', creeLeTs: 20250902, derniereUtilisation: '18 Janv. 2026 à 09:00' },
    ],
    1: [
        { id: 0, environnement: 'SANDBOX', active: true, maskedKey: 'pk_test_38R2...5c9d1e3f7a2b', fullKey: 'pk_test_38R2n7J4kX1pQ6wM9zV0yH3gF5c9d1e3f7a2b', creeLe: '18 Janv. 2026', creeLeTs: 20260118, derniereUtilisation: "Aujourd'hui à 08:10" },
    ],
    2: [
        { id: 0, environnement: 'PRODUCTION', active: true, maskedKey: 'pk_live_92T5...4a7b8c1d2e3f', fullKey: 'pk_live_92T5v3B6nK8jL1oP4rS7tU0wX4a7b8c1d2e3f', creeLe: '3 Févr. 2026', creeLeTs: 20260203, derniereUtilisation: "Aujourd'hui à 11:02" },
        { id: 1, environnement: 'PRODUCTION', active: false, maskedKey: 'pk_live_77M1...0v9u8t7s6r5q', fullKey: 'pk_live_77M1d4F7gK0nR3tV6xA9c0v9u8t7s6r5q', creeLe: '10 Nov. 2025', creeLeTs: 20251110, derniereUtilisation: '3 Févr. 2026 à 13:50' },
    ],
    3: [
        { id: 0, environnement: 'PRODUCTION', active: false, maskedKey: 'pk_live_14D8...9e0f1a2b3c4d', fullKey: 'pk_live_14D8h5G2jN7mQ0sV3xY6bC9e0f1a2b3c4d', creeLe: '22 Mars 2026', creeLeTs: 20260322, derniereUtilisation: '12 Juil. 2026 à 11:05' },
    ],
    4: [
        { id: 0, environnement: 'SANDBOX', active: true, maskedKey: 'pk_test_67F3...3b4c5d6e7f8a', fullKey: 'pk_test_67F3k9L2pR5tW8zA1dG4jM3b4c5d6e7f8a', creeLe: '22 Mars 2026', creeLeTs: 20260322, derniereUtilisation: '12 Juil. 2026 à 11:10' },
    ],
    5: [],
    6: [],
    7: [
        { id: 0, environnement: 'PRODUCTION', active: true, maskedKey: 'pk_live_20Q6...6f7a8b9c0d1e', fullKey: 'pk_live_20Q6m4N7pT1vX5bE8hJ2kR6f7a8b9c0d1e', creeLe: '2 Juin 2026', creeLeTs: 20260602, derniereUtilisation: "Aujourd'hui à 07:30" },
    ],
}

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

export const redirectUrlsByApp: Record<number, RedirectUrl[]> = {
    0: buildRedirectUrls('congoshop.cg'),
    1: buildRedirectUrls('sandbox.congoshop.cg'),
    2: buildRedirectUrls('telcorecharge.cg'),
    3: buildRedirectUrls('marchedigital.ci'),
    4: buildRedirectUrls('sandbox.marchedigital.ci'),
    5: buildRedirectUrls('paycollect.cg'),
    6: buildRedirectUrls('ecole-edu.cg'),
    7: buildRedirectUrls('fastdelivery.cg'),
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
