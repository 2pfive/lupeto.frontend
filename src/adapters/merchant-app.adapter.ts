import { countryLabel, type AppRow, type Environnement, type Statut } from '../data/merchantApps';
import type { MerchantAppDTO } from '../services/merchant-app';

export function mapEnvironment(environment?: string | null): Environnement {
    return environment?.toUpperCase() === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX';
}

export function mapStatus(status?: string | null): Statut {
    switch (status?.toUpperCase()) {
        case 'SUSPENDED':
            return 'suspended';
        case 'DISABLED':
            return 'disabled';
        default:
            return 'valide';
    }
}

function formatDate(value?: string): string {
    if (!value) return '—';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function getDomain(url?: string): string {
    if (!url) return '—';

    try {
        return new URL(url).hostname;
    } catch {
        return url;
    }
}

function getAvatarIndex(id: string): number {
    return [...id].reduce((hash, char) => ((hash * 31) + char.charCodeAt(0)) >>> 0, 0) % 4;
}

function countActiveApiKeys(app: MerchantAppDTO): number {
    const now = Date.now();
    const apiKeys = app.apiKeys ?? [];

    return apiKeys.filter((apiKey) => {
        if (apiKey.revoked_at) return false;
        return !apiKey.expires_at || new Date(apiKey.expires_at).getTime() > now;
    }).length;
}

/** Table id de compte -> nom affichable (membres du workspace). */
export type AccountNames = Record<string, string>;

export function adaptMerchantAppToRow(app: MerchantAppDTO, names: AccountNames = {}): AppRow {
    return {
        id: app.id,
        nom: app.name,
        code: app.code,
        creePar: (app.created_by && names[app.created_by]) || (app.created_by ? 'Ancien membre' : '—'),
        environnement: mapEnvironment(app.environment),
        statut: mapStatus(app.status),
        clesApi: app.apiKeys?.length ?? 0,
        apiKeysActive: countActiveApiKeys(app),
        icon: 'ServerCog',
        creeLe: formatDate(app.created_at),
        creeLeIso: app.created_at ?? undefined,
        derniereModification: formatDate(app.updated_at ?? app.created_at),
        pays: countryLabel(app.country_code),
        paysCode: app.country_code || '—',
        devise: app.currency || '—',
        description: app.description || '—',
        domain: getDomain(app.callback_url ?? app.webhook_url),
        callbackUrl: app.callback_url,
        webhookUrl: app.webhook_url,
        timeoutSeconds: app.timeout_seconds ?? 30,
        requetesApi: 0,
        requetesApiTrend: 0,
        transactions: 0,
        transactionsTrend: 0,
        webhooksActifs: app.webhook_url ? 1 : 0,
        tempsMoyenMs: 0,
        tempsMoyenTrend: 0,
        disponibilite: 0,
        disponibiliteTrend: 0,
        avatarIndex: getAvatarIndex(app.id),
    };
}

export function adaptMerchantAppsToRows(applications: MerchantAppDTO[], names: AccountNames = {}): AppRow[] {
    return applications.map((app) => adaptMerchantAppToRow(app, names));
}
