import type { ActivityLog } from '../services/security'
import { roleLabel } from './roles'

export type AuditTone = 'primary' | 'blue' | 'warning' | 'success' | 'error' | 'neutral'

export const TONE_CLASSES: Record<AuditTone, string> = {
    primary: 'bg-[var(--color-primary-soft)] text-primary',
    blue: 'bg-blue-soft text-blue',
    warning: 'bg-warning-soft text-warning',
    success: 'bg-[var(--color-success-soft)] text-[var(--color-success-strong)]',
    error: 'bg-error-soft text-error',
    neutral: 'bg-[var(--color-border-light)] text-muted',
}

interface ActionMeta { label: string; icon: string; tone: AuditTone }

/** Événements de sécurité du compte et du workspace (auth-service). */
export const ACTIVITY_ACTIONS: Record<string, ActionMeta> = {
    CLIENT_LOGIN_SUCCESS: { label: 'Connexion', icon: 'LogIn', tone: 'success' },
    CLIENT_LOGIN_FAILED: { label: 'Échec de connexion', icon: 'TriangleAlert', tone: 'error' },
    CLIENT_LOGIN_2FA_FAILED: { label: 'Code 2FA invalide', icon: 'ShieldAlert', tone: 'error' },
    LOGOUT: { label: 'Déconnexion', icon: 'LogOut', tone: 'neutral' },
    INVITATION_SENT: { label: 'Invitation envoyée', icon: 'Mail', tone: 'primary' },
    WORKSPACE_SWITCHED: { label: 'Changement de workspace', icon: 'RefreshCcw', tone: 'neutral' },
    INVITATION_CANCELLED: { label: 'Invitation annulée', icon: 'MailX', tone: 'warning' },
    INVITATION_ACCEPTED: { label: 'Invitation acceptée', icon: 'MailCheck', tone: 'success' },
    INVITATION_DECLINED: { label: 'Invitation refusée', icon: 'MailX', tone: 'warning' },
    MEMBER_ADDED: { label: 'Membre ajouté', icon: 'UserPlus', tone: 'success' },
    MEMBER_REMOVED: { label: 'Membre retiré', icon: 'UserMinus', tone: 'error' },
    MEMBER_ROLE_CHANGED: { label: 'Rôle modifié', icon: 'UserRoundCog', tone: 'blue' },
    PASSWORD_CHANGED: { label: 'Mot de passe modifié', icon: 'KeyRound', tone: 'blue' },
    PASSWORD_RESET_REQUESTED: { label: 'Réinitialisation de mot de passe demandée', icon: 'KeyRound', tone: 'blue' },
    PASSWORD_RESET: { label: 'Mot de passe réinitialisé', icon: 'KeyRound', tone: 'blue' },
    TWO_FACTOR_ENABLED: { label: '2FA activée', icon: 'ShieldCheck', tone: 'success' },
    TWO_FACTOR_DISABLED: { label: '2FA désactivée', icon: 'ShieldOff', tone: 'warning' },
    SESSION_REVOKED: { label: 'Session fermée', icon: 'MonitorOff', tone: 'warning' },
}

export function activityMeta(action: string): ActionMeta {
    // jamais le code brut
    return ACTIVITY_ACTIONS[action] ?? { label: 'Autre événement', icon: 'Activity', tone: 'neutral' }
}

export const personName = (a?: { firstname: string; lastname: string; email: string } | null) =>
    a ? `${a.firstname} ${a.lastname}`.trim() || a.email : null

/** Phrase de détail lisible pour un événement d'activité. */
export function describeActivity(log: ActivityLog): string {
    const d = log.details ?? {}
    const target = personName(log.target)
    switch (log.action) {
        case 'CLIENT_LOGIN_SUCCESS':
            return [d.provider === 'google' ? 'Via Google' : 'Par mot de passe', d.second_factor ? 'avec double authentification' : ''].filter(Boolean).join(' ')
        case 'CLIENT_LOGIN_FAILED': return `${d.reason ?? 'Identifiants incorrects'}${d.email ? ` (${d.email})` : ''}`
        case 'CLIENT_LOGIN_2FA_FAILED': return 'Mot de passe correct, code de vérification refusé'
        case 'INVITATION_SENT': return `${d.email ?? ''} · rôle ${roleLabel(d.role)}`
        case 'INVITATION_CANCELLED': return 'Lien d\'invitation désactivé'
        case 'INVITATION_ACCEPTED': return `${d.email ?? ''} a rejoint le workspace${d.account_created ? ' (nouveau compte)' : ''}`
        case 'INVITATION_DECLINED': return `${d.email ?? ''} a refusé l'invitation`
        case 'MEMBER_ADDED': return target ? `${target} ajouté au workspace` : 'Membre ajouté'
        case 'MEMBER_REMOVED': return target ? `${target} retiré du workspace` : 'Membre retiré'
        case 'MEMBER_ROLE_CHANGED': return `${target ?? 'Membre'} : ${roleLabel(d.before)} → ${roleLabel(d.after)}`
        case 'SESSION_REVOKED': return d.scope === 'others' ? `${d.revoked ?? 0} autre(s) session(s) fermée(s)` : 'Une session a été fermée'
        default: return ''
    }
}

/** Journal d'audit des applications (app-merchant-service). */
export const APP_ACTIONS: Record<string, ActionMeta> = {
    APPLICATION_CREATED: { label: 'Application créée', icon: 'SquarePlus', tone: 'success' },
    APPLICATION_UPDATED: { label: 'Application modifiée', icon: 'Pencil', tone: 'blue' },
    APPLICATION_DELETED: { label: 'Application supprimée', icon: 'Trash2', tone: 'error' },
    APPLICATION_SUSPENDED: { label: 'Application suspendue', icon: 'PauseCircle', tone: 'warning' },
    APPLICATION_ACTIVATED: { label: 'Application réactivée', icon: 'Play', tone: 'success' },
    APPLICATION_DISABLED: { label: 'Application désactivée', icon: 'Power', tone: 'error' },
    APPLICATION_WEBHOOK_UPDATED: { label: 'Webhook modifié', icon: 'Webhook', tone: 'blue' },
    APPLICATION_CALLBACK_UPDATED: { label: 'Callback modifié', icon: 'Link', tone: 'blue' },
    APPLICATION_REDIRECT_URLS_UPDATED: { label: 'URLs de redirection modifiées', icon: 'Link', tone: 'blue' },
    APPLICATION_WHITELIST_IP_ADDED: { label: 'IP autorisée ajoutée', icon: 'ShieldCheck', tone: 'success' },
    APPLICATION_WHITELIST_IP_REMOVED: { label: 'IP autorisée retirée', icon: 'ShieldOff', tone: 'warning' },
    APPLICATION_WHITELIST_IP_UPDATED: { label: 'IP autorisée modifiée', icon: 'ShieldCheck', tone: 'blue' },
    APPLICATION_ENVIRONMENT_SWITCHED_SANDBOX: { label: 'Bascule vers Sandbox', icon: 'Layers', tone: 'warning' },
    APPLICATION_ENVIRONMENT_SWITCHED_PRODUCTION: { label: 'Bascule vers Production', icon: 'Layers', tone: 'primary' },
}

export function appActionMeta(action: string): ActionMeta {
    if (APP_ACTIONS[action]) return APP_ACTIONS[action]
    if (action.includes('KEY')) return { label: 'Clé API modifiée', icon: 'KeyRound', tone: 'blue' }
    return { label: 'Autre événement', icon: 'Activity', tone: 'neutral' }
}
