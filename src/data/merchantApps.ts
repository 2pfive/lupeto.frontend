import { reactive } from 'vue'

export type Environnement = 'PRODUCTION' | 'SANDBOX'
export type Statut = 'valide' | 'suspended' | 'disabled'

export interface AppRow {
    id: number
    nom: string
    code: string
    creePar: string
    environnement: Environnement
    statut: Statut
    clesApi: number
}

const appRowsBase: Omit<AppRow, 'id'>[] = [
    { nom: 'Congo Shop', code: 'APP_7K2M9XQ', creePar: 'Isaac AKEBE', environnement: 'PRODUCTION', statut: 'valide', clesApi: 2 },
    { nom: 'Congo Shop Sandbox', code: 'APP_3T8L4RS', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 2 },
    { nom: 'TelCo Recharge', code: 'APP_9F1D2KP', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 3 },
    { nom: 'Marché Digital CI', code: 'APP_5B7N3WY', creePar: 'Joseph MOUAYA', environnement: 'PRODUCTION', statut: 'suspended', clesApi: 1 },
    { nom: 'Marché Digital CI Sandbox', code: 'APP_QW2E8UI', creePar: 'Joseph MOUAYA', environnement: 'SANDBOX', statut: 'valide', clesApi: 2 },
    { nom: 'PayCollect API', code: 'APP_2M9K7XZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'disabled', clesApi: 0 },
    { nom: 'École en ligne EDU+', code: 'APP_H4T6VBN', creePar: 'Isaac AKEBE', environnement: 'SANDBOX', statut: 'valide', clesApi: 0 },
    { nom: 'Fast Delivery App', code: 'APP_L8R1QAZ', creePar: 'Rigi ITOUA', environnement: 'PRODUCTION', statut: 'valide', clesApi: 4 },
]

export const appRows = reactive<AppRow[]>(appRowsBase.map((row, index) => ({ id: index, ...row })))

export const avatarGradients = ['bg-gradient-brand', 'bg-gradient-blue', 'bg-gradient-green', 'bg-gradient-kpi']

export function initials(name: string) {
    return name.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

export const statutTheme: Record<Statut, { color: 'success' | 'warning' | 'error'; label: string }> = {
    valide: { color: 'success', label: 'Validée' },
    suspended: { color: 'warning', label: 'Suspendue' },
    disabled: { color: 'error', label: 'Désactivée' },
}

export const environnementTheme: Record<Environnement, { color: 'primary' | 'blue'; label: string }> = {
    PRODUCTION: { color: 'primary', label: 'Production' },
    SANDBOX: { color: 'blue', label: 'Sandbox' },
}
