export interface JsonToken {
    type: 'indent' | 'key' | 'string' | 'number' | 'literal' | ''
    text: string
}

/** Chaîne (même non refermée, pendant la frappe), nombre, mot-clé ou indentation de début de ligne. */
const TOKEN = /^ +|"(?:\\.|[^"\\\n])*"?|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\b(?:true|false|null)\b/gm

/** Découpe un texte JSON pour le colorer. Tolère un JSON invalide : rien n'est perdu ni modifié. */
export function tokenizeJson(source: string): JsonToken[] {
    const tokens: JsonToken[] = []
    let end = 0
    for (const match of source.matchAll(TOKEN)) {
        const text = match[0]
        if (match.index > end) tokens.push({ type: '', text: source.slice(end, match.index) })
        end = match.index + text.length
        const type = typeOf(text, source.slice(end))
        // un jeton par niveau d'indentation (2 espaces) : chacun porte son repère vertical
        if (type === 'indent') for (const level of text.match(/ {1,2}/g)!) tokens.push({ type, text: level })
        else tokens.push({ type, text })
    }
    if (end < source.length) tokens.push({ type: '', text: source.slice(end) })
    return tokens
}

function typeOf(text: string, rest: string): JsonToken['type'] {
    if (text[0] === ' ') return 'indent'
    if (text[0] === '"') return /^\s*:/.test(rest) ? 'key' : 'string'
    return /^[-\d]/.test(text) ? 'number' : 'literal'
}
