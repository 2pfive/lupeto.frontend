/** Plage de dates en jours calendaires (AAAA-MM-JJ, heure locale) ; null = pas de borne. */
export interface DateRange {
    from: string | null;
    to: string | null;
}

export const EMPTY_RANGE: DateRange = { from: null, to: null };

export function toISODate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Plage se terminant aujourd'hui et remontant de `days` jours (aujourd'hui compris). */
export function lastDays(days: number): DateRange {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - (days - 1));
    return { from: toISODate(from), to: toISODate(to) };
}

export function thisMonth(): DateRange {
    const now = new Date();
    return { from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)), to: toISODate(now) };
}

export const isEmptyRange = (range: DateRange) => !range.from && !range.to;

const SHORT = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const FULL = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const parse = (iso: string) => new Date(`${iso}T00:00:00`);

/** « 12 juin – 21 juil. 2026 », « Depuis le 3 mars 2026 »… */
export function formatRange(range: DateRange): string {
    if (isEmptyRange(range)) return 'Toutes les dates';
    if (range.from && range.to) {
        const sameYear = parse(range.from).getFullYear() === parse(range.to).getFullYear();
        if (range.from === range.to) return FULL.format(parse(range.from));
        return `${(sameYear ? SHORT : FULL).format(parse(range.from))} – ${FULL.format(parse(range.to))}`;
    }
    return range.from ? `Depuis le ${FULL.format(parse(range.from))}` : `Jusqu'au ${FULL.format(parse(range.to as string))}`;
}

/** Vrai si l'instant (ISO complet) tombe dans la plage, bornes incluses. */
export function inRange(value: string | null | undefined, range: DateRange): boolean {
    if (isEmptyRange(range)) return true;
    if (!value) return false;
    const time = new Date(value).getTime();
    if (Number.isNaN(time)) return false;
    if (range.from && time < parse(range.from).getTime()) return false;
    if (range.to) {
        const end = parse(range.to);
        end.setDate(end.getDate() + 1);
        if (time >= end.getTime()) return false;
    }
    return true;
}
