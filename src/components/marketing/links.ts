import type { RouteLocationRaw } from 'vue-router'

/** Destinations réelles utilisées par le site public : un seul endroit à modifier. */
export const LINKS = {
    register: { name: 'login', query: { mode: 'register' } } as RouteLocationRaw,
    login: { name: 'login' } as RouteLocationRaw,
    dashboard: { name: 'dashboard' } as RouteLocationRaw,
    docs: { name: 'documentation' } as RouteLocationRaw,
    guide: { name: 'documentation', hash: '#introduction' } as RouteLocationRaw,
    apiReference: { name: 'documentation', hash: '#api-token' } as RouteLocationRaw,
    docPdf: '/docs/LupetoPay_API_Paiement_v1.pdf',
}
