/**
 * Copie un texte dans le presse-papiers. Retourne false si aucune méthode n'a fonctionné.
 * L'API moderne exige un contexte sécurisé (https ou localhost) et le focus de la page :
 * en cas de refus, on retombe sur une copie via un champ temporaire.
 */
export async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch {
        return legacyCopy(text)
    }
}

function legacyCopy(text: string): boolean {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
    document.body.appendChild(field)
    field.select()
    try {
        return document.execCommand('copy')
    } catch {
        return false
    } finally {
        document.body.removeChild(field)
    }
}
