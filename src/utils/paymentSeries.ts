import type { Payment } from '../services/payment';
import { periodStart } from './payments';

export interface PaymentSeries {
    labels: string[];
    successful: number[];
    failed: number[];
    inProgress: number[];
    /** Montant encaissé par période, dans la devise principale. */
    amounts: number[];
    currency: string;
    granularity: 'day' | 'month';
}

/** Au-delà de cette durée, on regroupe par mois pour garder un graphique lisible. */
const MAX_DAILY_BUCKETS = 92;
const DAY = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Regroupe les paiements par jour (ou par mois sur une longue période) : réussis, échoués ou
 * expirés, et en cours. Les périodes sans paiement apparaissent à zéro pour ne pas déformer la courbe.
 */
export function buildPaymentSeries(payments: Payment[], period: string): PaymentSeries {
    const now = new Date();
    const fromIso = periodStart(period);
    const earliest = payments.length ? Math.min(...payments.map((p) => new Date(p.created_at).getTime())) : now.getTime();
    const start = startOfDay(fromIso ? new Date(fromIso) : new Date(earliest));
    const end = startOfDay(now);
    const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY) + 1);
    const granularity: 'day' | 'month' = days > MAX_DAILY_BUCKETS ? 'month' : 'day';

    const keyOf = (date: Date) => granularity === 'day'
        ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
        : `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

    const labelOf = (date: Date) => granularity === 'day'
        ? date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
        : date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });

    // devise principale : celle qui a encaissé le plus
    const collected = new Map<string, number>();
    for (const p of payments) if (p.status === 'SUCCESSFUL') collected.set(p.currency, (collected.get(p.currency) ?? 0) + Number(p.amount));
    const currency = [...collected.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? payments[0]?.currency ?? 'XAF';

    const buckets = new Map<string, { label: string; successful: number; failed: number; inProgress: number; amount: number }>();
    const cursor = granularity === 'day' ? new Date(start) : new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= end) {
        buckets.set(keyOf(cursor), { label: labelOf(cursor), successful: 0, failed: 0, inProgress: 0, amount: 0 });
        if (granularity === 'day') cursor.setDate(cursor.getDate() + 1);
        else cursor.setMonth(cursor.getMonth() + 1);
    }

    for (const p of payments) {
        const bucket = buckets.get(keyOf(new Date(p.created_at)));
        if (!bucket) continue;
        if (p.status === 'SUCCESSFUL') {
            bucket.successful += 1;
            if (p.currency === currency) bucket.amount += Number(p.amount);
        } else if (p.status === 'FAILED' || p.status === 'EXPIRED') bucket.failed += 1;
        else bucket.inProgress += 1;
    }

    const list = [...buckets.values()];
    return {
        labels: list.map((b) => b.label),
        successful: list.map((b) => b.successful),
        failed: list.map((b) => b.failed),
        inProgress: list.map((b) => b.inProgress),
        amounts: list.map((b) => b.amount),
        currency,
        granularity,
    };
}
