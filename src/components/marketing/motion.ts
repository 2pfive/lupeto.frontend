import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { prefersReducedMotion, watchVisibility } from './reveal'

/**
 * Horloge d'une animation en boucle : `t` va de 0 à `duration` (ms) puis recommence.
 * Elle ne tourne que lorsque l'élément est visible ; avec « réduire les animations »,
 * elle reste figée sur `restAt` (l'état le plus parlant de l'illustration).
 */
export function useCycle(target: Ref<HTMLElement | null>, duration: number, restAt = duration * 0.7) {
    const t = ref(0)
    let raf = 0
    let last = 0
    let elapsed = 0
    let running = false
    let stopWatching: (() => void) | undefined

    const tick = (now: number) => {
        // Un onglet en arrière-plan ne fait pas « sauter » l'animation
        elapsed += Math.min(now - last, 100)
        last = now
        const next = elapsed % duration
        if (Math.abs(next - t.value) >= 40 || next < t.value) t.value = next
        raf = requestAnimationFrame(tick)
    }

    const start = () => {
        if (running) return
        running = true
        last = performance.now()
        raf = requestAnimationFrame(tick)
    }

    const pause = () => {
        running = false
        cancelAnimationFrame(raf)
    }

    onMounted(() => {
        if (prefersReducedMotion() || !target.value) {
            t.value = restAt
            return
        }
        stopWatching = watchVisibility(target.value, (visible) => (visible ? start() : pause()), '0px')
    })

    onBeforeUnmount(() => {
        pause()
        stopWatching?.()
    })

    return t
}

/** Progression 0 → 1 de `t` entre `from` et `to` (ms). */
export const progress = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))

/** Vrai entre `from` (inclus) et `to` (exclu). */
export const between = (t: number, from: number, to = Infinity) => t >= from && t < to
