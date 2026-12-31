/** Règle de l'inscription, reprise par tous les changements de mot de passe. */
export const PASSWORD_MIN_LENGTH = 6

/**
 * Valide un nouveau mot de passe et sa confirmation.
 * Retourne le premier message d'erreur, ou une chaîne vide si tout est valide.
 */
export function validateNewPassword(password: string, confirmation: string): string {
    if (password.length < PASSWORD_MIN_LENGTH) {
        return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`
    }
    if (password !== confirmation) {
        return 'Les deux mots de passe ne correspondent pas.'
    }
    return ''
}

/** Indicateur affiché sous le champ : informatif, il ne bloque pas la saisie. */
export function passwordStrength(value: string) {
    if (!value) return null
    let score = 0
    if (value.length >= 8) score++
    if (/[A-Z]/.test(value)) score++
    if (/[0-9]/.test(value)) score++
    if (/[^A-Za-z0-9]/.test(value)) score++
    if (value.length >= 12) score++

    if (score <= 1) return { label: 'Faible', level: 1, textClass: 'text-error', barClass: 'bg-error' }
    if (score <= 3) return { label: 'Moyen', level: 3, textClass: 'text-warning', barClass: 'bg-warning' }
    return { label: 'Fort', level: 5, textClass: 'text-success', barClass: 'bg-success' }
}
