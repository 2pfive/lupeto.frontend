import { BadgeCheck, Bell, CreditCard, Rocket, Trash2 } from 'lucide-vue-next';
import type { Component } from 'vue';

export interface CategoryMeta {
    label: string;
    description: string;
    icon: Component;
    /** Classes de la pastille d'icône. */
    tone: string;
}

const FALLBACK: CategoryMeta = {
    label: 'Notification',
    description: '',
    icon: Bell,
    tone: 'bg-[var(--color-background)] text-muted',
};

const CATEGORIES: Record<string, CategoryMeta> = {
    PRODUCTION_REQUEST: {
        label: 'Mises en production',
        description: "Un membre demande à passer une application en production, ou le propriétaire répond à une demande.",
        icon: Rocket,
        tone: 'bg-[var(--color-primary-soft)] text-primary',
    },
    APP_DELETION: {
        label: "Suppressions d'applications",
        description: "Une application du workspace est supprimée, avec le motif indiqué.",
        icon: Trash2,
        tone: 'bg-error-soft text-error',
    },
    PAYMENT: {
        label: 'Paiements',
        description: "Un paiement de production se termine : réussi, échoué ou expiré, avec le motif en cas d'échec. Aucun e-mail n'est envoyé.",
        icon: CreditCard,
        tone: 'bg-[var(--color-primary-soft)] text-primary',
    },
    KYC: {
        label: 'Dossier marchand et KYC',
        description: "Soumission, examen et décision sur le dossier KYC et la demande marchande.",
        icon: BadgeCheck,
        tone: 'bg-[var(--color-success-soft)] text-success',
    },
};

export const categoryMeta = (category: string): CategoryMeta => CATEGORIES[category] ?? FALLBACK;

const relative = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

/** « il y a 5 minutes », « hier »… */
export function timeAgo(value: string): string {
    const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
    const steps: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, size] of steps) {
        if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
    }
    return "à l'instant";
}

/** Libellé de regroupement : Aujourd'hui, Hier, puis la date. */
export function dayLabel(value: string): string {
    const date = new Date(value);
    const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const diffDays = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86400000);
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'Hier';
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}
