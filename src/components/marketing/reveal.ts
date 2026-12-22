import type { Directive } from 'vue'

let observer: IntersectionObserver | null = null

function sharedObserver() {
    observer ??= new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
        }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 })
    return observer
}

/** Apparition au défilement : `v-reveal` ou `v-reveal="120"` pour un délai en ms. */
export const vReveal: Directive<HTMLElement, number | undefined> = {
    mounted(el, binding) {
        el.classList.add('mk-reveal')
        if (binding.value) el.style.transitionDelay = `${binding.value}ms`
        sharedObserver().observe(el)
    },
    unmounted(el) {
        observer?.unobserve(el)
    },
}

/** Appelle `callback` une fois, quand l'élément devient visible. Renvoie la fonction d'arrêt. */
export function onceVisible(el: Element, callback: () => void, threshold = 0.3) {
    const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
            io.disconnect()
            callback()
        }
    }, { threshold })
    io.observe(el)
    return () => io.disconnect()
}

/** Suit la visibilité de l'élément (pour mettre en pause les animations hors écran). */
export function watchVisibility(el: Element, callback: (visible: boolean) => void, rootMargin = '100px') {
    const io = new IntersectionObserver((entries) => callback(entries.some((e) => e.isIntersecting)), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
}

export const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
