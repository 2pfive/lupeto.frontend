import type { Environnement } from '../data/merchantApps';
import type {
    ApiKey, ApiKeyStatus, RedirectType, RedirectUrl, WhitelistIp,
    ActivityEntry, JournalEntry,
} from '../data/merchantAppDetails';

export interface BackendRedirectUrl {
    id: string;
    url: string;
    app_id: string;
    type?: string | null;
}

export interface BackendWhitelistIp {
    id: number;
    ip_address: string;
    app_id: string;
    label?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface BackendAuditLog {
    id: number;
    action: string;
    created_at?: string | null;
    performed_by: string;
    performed_type?: string | null;
    old_value?: unknown;
    new_values?: unknown;
    ip_address?: string | null;
    user_agent?: string | null;
}

function formatDate(value?: string | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function formatTime(value?: string | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(date);
}

function formatDateTime(value?: string | null): string {
    if (!value) return '—';
    return `${formatDate(value)} • ${formatTime(value)}`;
}

function maskKey(key: string): string {
    if (!key) return '—';
    if (key.length <= 14) return `${key.slice(0, 4)}...${key.slice(-4)}`;
    return `${key.slice(0, 10)}...${key.slice(-6)}`;
}

interface ApiKeyLike {
    id: string;
    key: string;
    environment?: string | null;
    status?: string | null;
    created_at?: string | null;
    revoked_at?: string | null;
    expires_at?: string | null;
    last_usage?: string | null;
}

export function adaptApiKeyToUi(record: ApiKeyLike): ApiKey {
    const environment: Environnement = record.environment === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX';

    let status: ApiKeyStatus = 'active';
    if (record.status?.toUpperCase() === 'REVOKED') status = 'revoked';
    else if (record.expires_at && new Date(record.expires_at).getTime() < Date.now()) status = 'expired';

    return {
        id: record.id,
        environnement: environment,
        status,
        maskedKey: maskKey(record.key),
        fullKey: record.key,
        creeLe: formatDateTime(record.created_at),
        creeLeTs: record.created_at ? new Date(record.created_at).getTime() : 0,
        derniereUtilisation: record.last_usage ? formatDateTime(record.last_usage) : 'Jamais',
        derniereUtilisationTs: record.last_usage ? new Date(record.last_usage).getTime() : 0,
        expireLe: record.expires_at ? formatDateTime(record.expires_at) : undefined,
    };
}

/**
 * Tri d'affichage des clés API : la plus récente d'abord, et à date de
 * création égale, la plus récemment utilisée.
 */
export function compareApiKeysByRecency(a: ApiKey, b: ApiKey): number {
    if (b.creeLeTs !== a.creeLeTs) return b.creeLeTs - a.creeLeTs;
    return (b.derniereUtilisationTs ?? 0) - (a.derniereUtilisationTs ?? 0);
}

export function adaptApiKeysToUi(records: ApiKeyLike[]): ApiKey[] {
    return records.map(adaptApiKeyToUi).sort(compareApiKeysByRecency);
}

export function adaptRedirectUrlToUi(row: BackendRedirectUrl): RedirectUrl {
    const type: RedirectType = row.type === 'echec' || row.type === 'annulation' ? row.type : 'succes';
    return {
        id: row.id,
        url: row.url,
        type,
    };
}

export function adaptRedirectUrlsToUi(rows: BackendRedirectUrl[]): RedirectUrl[] {
    return rows.map(adaptRedirectUrlToUi);
}

export function adaptWhitelistIpToUi(row: BackendWhitelistIp): WhitelistIp {
    return {
        id: row.id,
        ip: row.ip_address,
        label: row.label ?? '',
    };
}

export function adaptWhitelistIpsToUi(rows: BackendWhitelistIp[]): WhitelistIp[] {
    return rows.map(adaptWhitelistIpToUi);
}

const ACTION_TITLES: Record<string, string> = {
    APPLICATION_CREATED: 'Application créée',
    APPLICATION_UPDATED: 'Application modifiée',
    APPLICATION_DELETED: 'Application supprimée',
    APPLICATION_SUSPENDED: 'Application suspendue',
    APPLICATION_ACTIVATED: 'Application réactivée',
    APPLICATION_DISABLED: 'Application désactivée',
    APPLICATION_WEBHOOK_UPDATED: 'Webhook modifié',
    APPLICATION_CALLBACK_UPDATED: 'Callback modifié',
    APPLICATION_REDIRECT_URLS_UPDATED: 'URLs de redirection mises à jour',
    APPLICATION_WHITELIST_IP_ADDED: 'IP autorisée ajoutée',
    APPLICATION_WHITELIST_IP_REMOVED: 'IP autorisée retirée',
    APPLICATION_WHITELIST_IP_UPDATED: 'IP autorisée modifiée',
    APPLICATION_ENVIRONMENT_SWITCHED_SANDBOX: 'Bascule vers Sandbox',
    APPLICATION_ENVIRONMENT_SWITCHED_PRODUCTION: 'Bascule vers Production',
};

function actionTitle(action: string): string {
    return ACTION_TITLES[action] ?? 'Autre événement';
}

function actionIcon(action: string): string {
    if (action.includes('KEY')) return 'KeyRound';
    if (action.includes('WEBHOOK')) return 'Webhook';
    if (action.includes('REDIRECT')) return 'Link';
    if (action.includes('CALLBACK')) return 'Link';
    if (action.includes('WHITELIST')) return 'ShieldCheck';
    if (action.includes('SUSPEND')) return 'PauseCircle';
    if (action.includes('ACTIVATE')) return 'Play';
    if (action.includes('DISABLE') || action.includes('DELETE')) return 'Power';
    if (action.includes('ENVIRONMENT')) return 'Layers';
    return 'SquarePlus';
}

function groupLabel(value?: string | null): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayDiff = Math.round((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000);

    if (dayDiff === 0) return "Aujourd'hui";
    if (dayDiff === 1) return 'Hier';
    return formatDate(value);
}

function shortAccountId(accountId: string): string {
    if (accountId.length <= 8) return accountId;
    return `${accountId.slice(0, 8)}…`;
}

/** Retourne le nom complet d'un compte à partir de son ID, ou undefined s'il est inconnu. */
export type AccountNameResolver = (accountId: string) => string | undefined;

function displayName(accountId: string, resolveName?: AccountNameResolver): string {
    return resolveName?.(accountId) ?? shortAccountId(accountId);
}

export function adaptAuditLogsToActivity(logs: BackendAuditLog[], resolveName?: AccountNameResolver): ActivityEntry[] {
    const sorted = [...logs].sort((a, b) => {
        const at = a.created_at ? new Date(a.created_at).getTime() : 0;
        const bt = b.created_at ? new Date(b.created_at).getTime() : 0;
        return bt - at;
    });

    return sorted.map((log) => ({
        id: log.id,
        group: groupLabel(log.created_at),
        icon: actionIcon(log.action),
        title: actionTitle(log.action),
        time: formatTime(log.created_at),
        author: displayName(log.performed_by, resolveName),
        role: log.performed_type === 'ADMIN' ? 'Admin' : 'Client',
    }));
}

export function adaptAuditLogsToJournal(logs: BackendAuditLog[], resolveName?: AccountNameResolver): JournalEntry[] {
    const sorted = [...logs].sort((a, b) => {
        const at = a.created_at ? new Date(a.created_at).getTime() : 0;
        const bt = b.created_at ? new Date(b.created_at).getTime() : 0;
        return bt - at;
    });

    return sorted.map((log) => ({
        id: log.id,
        dateHeure: formatDateTime(log.created_at),
        utilisateur: displayName(log.performed_by, resolveName),
        action: actionTitle(log.action),
        type: log.performed_type === 'ADMIN' ? 'ADMIN' : 'CLIENT',
        ip: log.ip_address ?? '—',
    }));
}
