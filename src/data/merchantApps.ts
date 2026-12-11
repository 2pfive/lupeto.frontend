import { reactive, type Component } from 'vue'
import FlagForCongoBrazzavilleIcon from '@iconify-vue/emojione/flag-for-congo-brazzaville'
import FlagForCoteDivoireIcon from '@iconify-vue/emojione/flag-for-cote-divoire'
import FlagForCameroonIcon from '@iconify-vue/emojione/flag-for-cameroon'
import FlagForGabonIcon from '@iconify-vue/emojione/flag-for-gabon'
import FlagForSenegalIcon from '@iconify-vue/emojione/flag-for-senegal'

export type Environnement = 'PRODUCTION' | 'SANDBOX'
export type Statut = 'valide' | 'suspended' | 'disabled'

export interface AppRow {
    id: string | number
    nom: string
    code: string
    creePar: string
    environnement: Environnement
    statut: Statut
    clesApi: number
    icon: string
    creeLe: string
    /** Date de création ISO, pour le filtre par période. */
    creeLeIso?: string
    derniereModification: string
    pays: string
    paysCode: string
    devise: string
    description: string
    domain: string
    callbackUrl?: string
    webhookUrl?: string
    timeoutSeconds: number
    requetesApi: number
    requetesApiTrend: number
    transactions: number
    transactionsTrend: number
    webhooksActifs: number
    tempsMoyenMs: number
    tempsMoyenTrend: number
    disponibilite: number
    disponibiliteTrend: number
    avatarIndex?: number
    apiKeysActive?: number
}

const appRowsBase: Omit<AppRow, 'id'>[] = [
    { nom: 'Congo Shop', code: 'APP_7K2M9XQ', creePar: 'Isaac AKEBE', environnement: 'PRODUCTION', statut: 'valide', clesApi: 2, icon: 'ShoppingCart', creeLe: '18 janv. 2026 • 10:15', derniereModification: "Aujourd'hui à 10:25", pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Plateforme e-commerce Congo Shop', domain: 'congoshop.cg', timeoutSeconds: 30, requetesApi: 125456, requetesApiTrend: 12.5, transactions: 42895, transactionsTrend: 8.3, webhooksActifs: 1, tempsMoyenMs: 185, tempsMoyenTrend: -15, disponibilite: 99.98, disponibiliteTrend: 0.02 },
    { nom: 'Congo Shop Sandbox', code: 'APP_3T8L4RS', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 2, icon: 'ShoppingCart', creeLe: '18 janv. 2026 • 10:20', derniereModification: "Aujourd'hui à 09:40", pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Environnement de test pour Congo Shop', domain: 'sandbox.congoshop.cg', timeoutSeconds: 30, requetesApi: 8320, requetesApiTrend: 4.1, transactions: 2140, transactionsTrend: -2.6, webhooksActifs: 0, tempsMoyenMs: 142, tempsMoyenTrend: -3, disponibilite: 99.90, disponibiliteTrend: 0.01 },
    { nom: 'TelCo Recharge', code: 'APP_9F1D2KP', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 3, icon: 'Smartphone', creeLe: '3 févr. 2026 • 14:02', derniereModification: 'Hier à 17:10', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Recharge de crédit télécom en ligne', domain: 'telcorecharge.cg', timeoutSeconds: 30, requetesApi: 286340, requetesApiTrend: 18.9, transactions: 98450, transactionsTrend: 15.2, webhooksActifs: 2, tempsMoyenMs: 210, tempsMoyenTrend: 6, disponibilite: 99.95, disponibiliteTrend: -0.01 },
    { nom: 'Marché Digital CI', code: 'APP_5B7N3WY', creePar: 'Joseph MOUAYA', environnement: 'PRODUCTION', statut: 'suspended', clesApi: 1, icon: 'Store', creeLe: '22 mars 2026 • 09:30', derniereModification: '12 juil. 2026 à 11:05', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: "Marketplace multi-vendeurs en Côte d'Ivoire", domain: 'marchedigital.ci', timeoutSeconds: 30, requetesApi: 15230, requetesApiTrend: -8.4, transactions: 5210, transactionsTrend: -6.1, webhooksActifs: 0, tempsMoyenMs: 310, tempsMoyenTrend: 22, disponibilite: 97.20, disponibiliteTrend: -1.8 },
    { nom: 'Marché Digital CI Sandbox', code: 'APP_QW2E8UI', creePar: 'Joseph MOUAYA', environnement: 'SANDBOX', statut: 'valide', clesApi: 2, icon: 'Store', creeLe: '22 mars 2026 • 09:35', derniereModification: '12 juil. 2026 à 11:10', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Environnement de test pour Marché Digital CI', domain: 'sandbox.marchedigital.ci', timeoutSeconds: 30, requetesApi: 3120, requetesApiTrend: 5.5, transactions: 980, transactionsTrend: 3.2, webhooksActifs: 0, tempsMoyenMs: 128, tempsMoyenTrend: -4, disponibilite: 99.99, disponibiliteTrend: 0.01 },
    { nom: 'PayCollect API', code: 'APP_2M9K7XZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'disabled', clesApi: 0, icon: 'CreditCard', creeLe: '5 avr. 2026 • 16:45', derniereModification: '28 juin 2026 à 08:20', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'API de collecte de paiements pour partenaires', domain: 'paycollect.cg', timeoutSeconds: 30, requetesApi: 410, requetesApiTrend: -30, transactions: 96, transactionsTrend: -28.5, webhooksActifs: 0, tempsMoyenMs: 640, tempsMoyenTrend: 45, disponibilite: 92.10, disponibiliteTrend: -5.3 },
    { nom: 'École en ligne EDU+', code: 'APP_H4T6VBN', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 0, icon: 'GraduationCap', creeLe: '14 mai 2026 • 11:00', derniereModification: '20 juil. 2026 à 15:30', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Paiement des frais de scolarité en ligne', domain: 'ecole-edu.cg', timeoutSeconds: 30, requetesApi: 54210, requetesApiTrend: 22.7, transactions: 19870, transactionsTrend: 19.4, webhooksActifs: 1, tempsMoyenMs: 165, tempsMoyenTrend: -9, disponibilite: 99.97, disponibiliteTrend: 0.03 },
    { nom: 'Fast Delivery App', code: 'APP_L8R1QAZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 4, icon: 'Truck', creeLe: '2 juin 2026 • 08:50', derniereModification: '25 juil. 2026 à 13:15', pays: 'Congo', paysCode: 'CG', devise: 'XAF', description: 'Livraison express et paiement à la commande', domain: 'fastdelivery.cg', timeoutSeconds: 30, requetesApi: 198340, requetesApiTrend: 9.8, transactions: 76210, transactionsTrend: 7.5, webhooksActifs: 3, tempsMoyenMs: 175, tempsMoyenTrend: -5, disponibilite: 99.96, disponibiliteTrend: 0.01 },
]

export const appRows = reactive<AppRow[]>(appRowsBase.map((row, index) => ({ id: index, ...row })))

export const avatarGradients = ['bg-gradient-brand', 'bg-gradient-blue', 'bg-gradient-green', 'bg-gradient-kpi']

export function initials(name: string) {
    return name.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

export const statutTheme: Record<Statut, { color: 'success' | 'warning' | 'error'; label: string; icon: string }> = {
    valide: { color: 'success', label: 'Validée', icon: 'CircleCheck' },
    suspended: { color: 'warning', label: 'Suspendue', icon: 'PauseCircle' },
    disabled: { color: 'error', label: 'Désactivée', icon: 'CircleX' },
}

export const environnementTheme: Record<Environnement, { color: 'primary' | 'blue'; label: string; icon: string }> = {
    PRODUCTION: { color: 'primary', label: 'Production', icon: 'Rocket' },
    SANDBOX: { color: 'blue', label: 'Sandbox', icon: 'FlaskConical' },
}

export function generateAppCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let suffix = ''
    for (let i = 0; i < 7; i++) suffix += chars[Math.floor(Math.random() * chars.length)]
    return `APP_${suffix}`
}

export interface CountryOption {
    label: string
    value: string
    devise: string
    flag: Component
}

export const countryOptions: CountryOption[] = [
    { label: 'Congo', value: 'CG', devise: 'XAF', flag: FlagForCongoBrazzavilleIcon },
    { label: "Côte d'Ivoire", value: 'CI', devise: 'XOF', flag: FlagForCoteDivoireIcon },
    { label: 'Cameroun', value: 'CM', devise: 'XAF', flag: FlagForCameroonIcon },
    { label: 'Gabon', value: 'GA', devise: 'XAF', flag: FlagForGabonIcon },
    { label: 'Sénégal', value: 'SN', devise: 'XOF', flag: FlagForSenegalIcon },
]

/** Nom de la région à partir de son code (« CG » -> « Congo »). */
export function countryLabel(code?: string | null): string {
    if (!code) return '—'
    return countryOptions.find((c) => c.value === code)?.label ?? code
}

/** Drapeau de la région ; undefined si elle n'a pas d'illustration. */
export const countryFlag = (code?: string | null) => countryOptions.find((c) => c.value === code)?.flag

export const currencyOptions = [
    { label: 'XAF - Franc CFA (CEMAC)', value: 'XAF' },
    { label: 'XOF - Franc CFA (UEMOA)', value: 'XOF' },
]
