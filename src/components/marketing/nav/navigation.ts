import type { RouteLocationRaw } from 'vue-router'
import { LINKS } from '../links'

export interface NavLink {
    label: string
    desc?: string
    to?: RouteLocationRaw
    href?: string
    badge?: string
}

export interface NavColumn {
    title: string
    links: NavLink[]
}

export interface NavMenu {
    id: string
    label: string
    /** `rich` : liens avec description (menu Produits) ; `simple` : liens seuls en colonnes séparées. */
    layout: 'rich' | 'simple'
    columns: NavColumn[]
    aside?: NavColumn & { card?: { title: string, text: string, link: NavLink } }
    footer?: NavLink
}

const page = (name: string, hash?: string): RouteLocationRaw => (hash ? { name, hash } : { name })

export const MENUS: NavMenu[] = [
    {
        id: 'produits',
        label: 'Produits',
        layout: 'rich',
        columns: [
            {
                title: 'Encaisser',
                links: [
                    { label: 'Collecte Mobile Money', desc: 'Paiements MoMo depuis votre site ou votre application', to: page('paiements') },
                    { label: 'Applications marchandes', desc: 'Un espace et des clés par service', to: page('paiements', '#applications') },
                    { label: 'URLs de redirection', desc: 'Retour du client après le paiement', to: page('paiements', '#redirection') },
                ],
            },
            {
                title: 'Intégrer',
                links: [
                    { label: 'API de paiement', desc: 'Trois appels pour encaisser', to: page('developpeurs') },
                    { label: 'Webhooks signés', desc: 'Chaque statut envoyé à votre serveur', to: page('developpeurs', '#webhooks') },
                    { label: 'Sandbox', desc: 'Tests complets sans argent réel', to: page('developpeurs', '#sandbox') },
                ],
            },
            {
                title: 'Piloter',
                links: [
                    { label: 'Tableau de bord', desc: 'Volumes, taux de succès et opérateurs', to: page('gestion') },
                    { label: 'Transactions', desc: 'Recherche et détail de chaque paiement', to: page('gestion', '#transactions') },
                    { label: 'Équipes et rôles', desc: 'Des permissions adaptées à chaque membre', to: page('gestion', '#equipes') },
                ],
            },
            {
                title: 'Sécuriser',
                links: [
                    { label: 'Clés API', desc: 'Une clé par environnement', to: page('securite', '#cles') },
                    { label: "Liste blanche d'IP", desc: 'Appels acceptés depuis vos serveurs uniquement', to: page('securite', '#ip') },
                    { label: "Journal d'audit", desc: 'La trace de chaque action sensible', to: page('securite', '#audit') },
                    { label: 'Vérification KYC', desc: 'Dossier validé avant la production', to: page('securite', '#kyc') },
                ],
            },
        ],
        aside: {
            title: 'Moyens de paiement',
            links: [
                { label: 'MTN MoMo', desc: 'Disponible au Congo', to: page('paiements', '#operateurs') },
                { label: 'Airtel Money', desc: 'Bientôt disponible', badge: 'Bientôt', to: page('paiements', '#operateurs') },
            ],
            card: {
                title: 'Sandbox gratuite',
                text: 'Créez un compte et simulez vos premiers paiements dès aujourd’hui.',
                link: { label: 'Créer un compte', to: LINKS.register },
            },
        },
        footer: { label: 'Voir tous les produits', to: { name: 'home', hash: '#produits' } },
    },
    {
        id: 'solutions',
        label: 'Solutions',
        layout: 'simple',
        columns: [
            {
                title: "Par cas d'usage",
                links: [
                    { label: 'E-commerce', to: page('solutions', '#e-commerce') },
                    { label: 'Applications mobiles', to: page('solutions', '#applications-mobiles') },
                    { label: 'Livraison et commandes', to: page('solutions', '#livraison') },
                    { label: 'Éducation', to: page('solutions', '#education') },
                ],
            },
            {
                title: "Par type d'entreprise",
                links: [
                    { label: 'Commerçants indépendants', to: page('solutions', '#independants') },
                    { label: 'Entreprises multiservices', to: page('solutions', '#multiservices') },
                ],
            },
        ],
        aside: {
            title: 'Démarrer',
            links: [
                { label: 'Créer un compte', to: LINKS.register },
                { label: 'Lire la documentation', to: LINKS.docs },
            ],
        },
    },
    {
        id: 'developpeurs',
        label: 'Développeurs',
        layout: 'simple',
        columns: [
            {
                title: 'Documentation',
                links: [
                    { label: 'Documentation', to: LINKS.docs },
                    { label: "Référence de l'API", to: LINKS.apiReference },
                    { label: 'Documentation PDF', href: LINKS.docPdf },
                    { label: 'Présentation pour les développeurs', to: page('developpeurs') },
                ],
            },
            {
                title: 'Guides',
                links: [
                    { label: 'Encaisser un premier paiement', to: page('developpeurs', '#premier-paiement') },
                    { label: 'Suivre les statuts de paiement', to: page('developpeurs', '#statuts') },
                    { label: 'Vérifier la signature des webhooks', to: page('developpeurs', '#webhooks') },
                    { label: 'Passer en production', to: page('developpeurs', '#production') },
                ],
            },
            {
                title: 'Outils',
                links: [
                    { label: 'Console sandbox', to: { name: 'sandbox-console' } },
                    { label: 'Clés API', to: page('securite', '#cles') },
                ],
            },
        ],
    },
    {
        id: 'ressources',
        label: 'Ressources',
        layout: 'simple',
        columns: [
            {
                title: 'Démarrer',
                links: [
                    { label: 'Créer un compte', to: LINKS.register },
                    { label: 'Se connecter', to: LINKS.login },
                ],
            },
            {
                title: 'Documentation',
                links: [
                    { label: 'Documentation', to: LINKS.docs },
                    { label: "Référence de l'API", to: LINKS.apiReference },
                    { label: 'Documentation PDF', href: LINKS.docPdf },
                ],
            },
            {
                title: 'Sécurité',
                links: [
                    { label: 'Sécurité et conformité', to: page('securite') },
                    { label: 'Vérification KYC', to: page('securite', '#kyc') },
                ],
            },
        ],
    },
]
