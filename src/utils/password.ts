export const PASSWORD_MIN_LENGTH = 8

/**
 * Valide un nouveau mot de passe et sa confirmation.
 * Retourne le premier message d'erreur, ou une chaîne vide si tout est valide.
 */
export function validateNewPassword(password: string, confirmation: string): string {
    if (password.length < PASSWORD_MIN_LENGTH) {
        return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return 'Le mot de passe doit contenir au moins une lettre et un chiffre.'
    }
    if (password !== confirmation) {
        return 'Les deux mots de passe ne correspondent pas.'
    }
    return ''
}
