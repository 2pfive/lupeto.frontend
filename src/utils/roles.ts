/**
 * Rôles client attribuables lors d'une invitation de workspace.
 * Les valeurs correspondent aux noms de ClientRole côté auth-service.
 */
export const WORKSPACE_ROLES: { label: string; value: string }[] = [
    { label: 'Administrateur', value: 'admin' },
    { label: 'Développeur', value: 'developer' },
]

const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Administrateur',
    developer: 'Développeur',
    developper: 'Développeur',
}

export function roleLabel(role?: string | null): string {
    if (!role) return '—'
    return ROLE_LABELS[role] ?? role
}
