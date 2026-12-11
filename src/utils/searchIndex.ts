import { ArrowLeftRight, BadgeCheck, BellRing, BookOpen, CircleUser, House, ScrollText, Server, ShieldCheck, ShieldHalf, Users, type LucideIcon } from 'lucide-vue-next';

export interface SearchModule {
    label: string;
    description: string;
    /** Nom de la route vers laquelle on navigue. */
    route: string;
    icon: LucideIcon;
    /** Mots que l'utilisateur peut taper sans connaître le libellé exact. */
    keywords: string[];
}

export const SEARCH_MODULES: SearchModule[] = [
    { label: 'Tableau de bord', description: "Vue d'ensemble de votre activité", route: 'dashboard', icon: House, keywords: ['accueil', 'dashboard', 'statistiques', 'home'] },
    { label: 'Transactions', description: 'Paiements reçus et leur statut', route: 'transactions', icon: ArrowLeftRight, keywords: ['paiements', 'encaissements', 'collectes', 'mobile money', 'historique'] },
    { label: 'Applications marchandes', description: 'Vos applications, clés API et environnements', route: 'app', icon: Server, keywords: ['apps', 'clés api', 'cles api', 'production', 'sandbox', 'webhook', 'whitelist', 'ip'] },
    { label: 'Notifications', description: 'Événements de votre workspace', route: 'notifications', icon: BellRing, keywords: ['alertes', 'messages', 'demandes'] },
    { label: 'Logs et événements', description: "Journal d'activité du workspace", route: 'audit', icon: ScrollText, keywords: ['audit', 'journal', 'historique', 'activité', 'activite', 'connexions'] },
    { label: 'Documentation API', description: "Référence de l'API de paiement", route: 'api-docs', icon: BookOpen, keywords: ['api', 'doc', 'endpoints', 'intégration', 'integration', 'référence'] },
    { label: "Guide d'intégration", description: 'Pas à pas pour accepter un paiement', route: 'api-guide', icon: BookOpen, keywords: ['guide', 'tutoriel', 'démarrer', 'demarrer', 'opérateurs', 'operateurs'] },
    { label: 'Membres et accès', description: 'Équipe, invitations et workspace', route: 'settings-workspace', icon: Users, keywords: ['équipe', 'equipe', 'inviter', 'membres', 'workspace', 'paramètres'] },
    { label: 'Rôles et permissions', description: 'Droits de chaque rôle', route: 'settings-roles', icon: ShieldHalf, keywords: ['droits', 'administrateur', 'développeur', 'developpeur', 'accès'] },
    { label: 'Notifications (réglages)', description: 'Partage des notifications avec les membres', route: 'settings-notifications', icon: BellRing, keywords: ['préférences', 'preferences', 'partage', 'e-mails', 'emails'] },
    { label: 'Sécurité', description: 'Mot de passe, double authentification, sessions', route: 'settings-security', icon: ShieldCheck, keywords: ['mot de passe', '2fa', 'otp', 'authentification', 'sessions'] },
    { label: 'Mon profil', description: 'Informations personnelles et photo', route: 'profile', icon: CircleUser, keywords: ['compte', 'photo', 'avatar', 'nom', 'téléphone', 'telephone', 'e-mail'] },
    { label: 'Vérification KYC', description: 'Dossier marchand et pièces justificatives', route: 'onboarding', icon: BadgeCheck, keywords: ['kyc', 'identité', 'identite', 'dossier', 'pièces', 'pieces', 'vérification', 'verification'] },
];

/** Minuscules sans accents : « Sécurité » et « securite » se valent. */
export const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Modules dont le libellé, la description ou un mot-clé contient chaque mot saisi. */
export function searchModules(query: string): SearchModule[] {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return SEARCH_MODULES
        .map((module) => {
            const label = normalize(module.label);
            const haystack = [label, normalize(module.description), ...module.keywords.map(normalize)].join(' ');
            if (!words.every((word) => haystack.includes(word))) return null;
            // un libellé qui commence par la saisie passe devant
            return { module, score: words.every((word) => label.startsWith(word) || label.includes(` ${word}`)) ? 0 : 1 };
        })
        .filter((entry): entry is { module: SearchModule; score: number } => entry !== null)
        .sort((a, b) => a.score - b.score)
        .map((entry) => entry.module);
}
