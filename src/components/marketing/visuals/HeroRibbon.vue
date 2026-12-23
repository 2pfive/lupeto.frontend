<template>
    <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
/**
 * Ruban soyeux qui traverse le hero (équivalent de la vague animée de la référence).
 * Une bande est découpée en lanières ; une torsion le long du ruban fait apparaître
 * l'endroit et l'envers, chacun avec sa lumière. Rendu sur canvas 2D, en pause hors écran.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const props = withDefaults(defineProps<{ variant?: 'hero' | 'compact' }>(), { variant: 'hero' })

const canvasRef = ref<HTMLCanvasElement | null>(null)

// Couleurs le long de la largeur du ruban (bleu → violet LupétoPay → rose → orange)
const STOPS: [number, [number, number, number]][] = [
    [0, [72, 120, 255]],
    [0.28, [104, 62, 245]],
    [0.5, [146, 64, 255]],
    [0.72, [236, 90, 190]],
    [1, [255, 150, 92]],
]

function colorAt(s: number): [number, number, number] {
    for (let i = 1; i < STOPS.length; i++) {
        const [p1, c1] = STOPS[i]
        const [p0, c0] = STOPS[i - 1]
        if (s <= p1) {
            const t = (s - p0) / (p1 - p0)
            return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t]
        }
    }
    return STOPS[STOPS.length - 1][1]
}

type Pt = [number, number]
const bezier = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
    const u = 1 - t
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]
}

let raf = 0
let running = false
let stopVisibility: (() => void) | undefined
let resizeObserver: ResizeObserver | undefined

const SEGMENTS = 60
const STRIPS = 30
const LIGHT_STOPS = 6
const SCALE = 0.5
const FRAME_MS = 1000 / 30

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
    ctx.clearRect(0, 0, w, h)
    const compact = props.variant === 'compact'
    const k = time * 0.00022
    const wob = (f: number, a: number) => Math.sin(k * f) * a

    // Deux bords du ruban : il entre largement par le haut et ressort, resserré, par le bord droit
    const A: [Pt, Pt, Pt, Pt] = compact
        ? [[w * 0.05, -h * 0.1], [w * 0.35, h * (0.3 + wob(1.1, 0.03))], [w * 0.7, h * 0.55], [w * 1.05, h * 1.05]]
        : [[w * 0.44, -h * 0.12], [w * (0.6 + wob(0.9, 0.02)), h * 0.36], [w * 0.74, h * (0.66 + wob(1.3, 0.03))], [w * 0.95, h * 1.1]]
    const B: [Pt, Pt, Pt, Pt] = compact
        ? [[w * 0.5, -h * 0.1], [w * 0.8, h * 0.2], [w * 0.95, h * (0.4 + wob(1.2, 0.03))], [w * 1.2, h * 0.75]]
        : [[w * 0.8, -h * 0.12], [w * (0.96 + wob(1.1, 0.02)), h * 0.16], [w * 1.0, h * (0.42 + wob(0.8, 0.03))], [w * 1.12, h * 0.7]]

    // Positions des bords et torsion à chaque pas le long du ruban
    const rows: { a: Pt, b: Pt, c: number }[] = []
    for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS
        const twist = Math.PI * (0.06 + 0.3 * t) + Math.sin(k * 1.7 + t * 2.4) * 0.12
        rows.push({ a: bezier(...A, t), b: bezier(...B, t), c: Math.cos(twist) })
    }

    const point = (row: { a: Pt, b: Pt, c: number }, sv: number): Pt => {
        // La torsion resserre la largeur visible : u se rapproche du milieu quand cos diminue
        const u = 0.5 + (sv - 0.5) * row.c
        return [row.a[0] + (row.b[0] - row.a[0]) * u, row.a[1] + (row.b[1] - row.a[1]) * u]
    }

    // Une forme par lanière : bord gauche à l'aller, bord droit au retour, dégradé de lumière le long du ruban
    ctx.lineJoin = 'round'
    ctx.lineWidth = 1
    const first = rows[0], last = rows[SEGMENTS]
    const start: Pt = [(first.a[0] + first.b[0]) / 2, (first.a[1] + first.b[1]) / 2]
    const end: Pt = [(last.a[0] + last.b[0]) / 2, (last.a[1] + last.b[1]) / 2]
    for (let s = 0; s < STRIPS; s++) {
        const s0 = s / STRIPS
        const s1 = (s + 1) / STRIPS
        const [r, g, b] = colorAt((s0 + s1) / 2)
        const gradient = ctx.createLinearGradient(start[0], start[1], end[0], end[1])
        for (let j = 0; j <= LIGHT_STOPS; j++) {
            const row = rows[Math.round((j / LIGHT_STOPS) * SEGMENTS)]
            const light = 0.55 + 0.45 * Math.abs(row.c)
            const mix = (v: number) => (v * light + 255 * (1 - light)) | 0
            gradient.addColorStop(j / LIGHT_STOPS, `rgb(${mix(r)},${mix(g)},${mix(b)})`)
        }
        ctx.beginPath()
        for (let i = 0; i <= SEGMENTS; i++) {
            const q = point(rows[i], s0)
            if (i === 0) ctx.moveTo(q[0], q[1])
            else ctx.lineTo(q[0], q[1])
        }
        for (let i = SEGMENTS; i >= 0; i--) {
            const q = point(rows[i], s1)
            ctx.lineTo(q[0], q[1])
        }
        ctx.closePath()
        ctx.fillStyle = gradient
        ctx.strokeStyle = gradient
        ctx.fill()
        ctx.stroke()
    }

    // Reflet doux le long du pli
    const grad = ctx.createLinearGradient(w * 0.5, 0, w, h)
    grad.addColorStop(0, 'rgba(255,255,255,0.18)')
    grad.addColorStop(0.5, 'rgba(255,255,255,0)')
    grad.addColorStop(1, 'rgba(255,255,255,0.08)')
    ctx.globalCompositeOperation = 'source-atop'
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
}

onMounted(() => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
        const rect = canvas.getBoundingClientRect()
        const ratio = Math.min(window.devicePixelRatio || 1, 2) * SCALE
        canvas.width = Math.max(1, Math.round(rect.width * ratio))
        canvas.height = Math.max(1, Math.round(rect.height * ratio))
        if (!running) draw(ctx, canvas.width, canvas.height, performance.now())
    }

    let lastFrame = 0
    const loop = (now: number) => {
        if (now - lastFrame >= FRAME_MS) {
            lastFrame = now
            draw(ctx, canvas.width, canvas.height, now)
        }
        raf = requestAnimationFrame(loop)
    }

    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    if (prefersReducedMotion()) return
    stopVisibility = watchVisibility(canvas, (visible) => {
        if (visible && !running) {
            running = true
            raf = requestAnimationFrame(loop)
        } else if (!visible && running) {
            running = false
            cancelAnimationFrame(raf)
        }
    })
})

onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    stopVisibility?.()
    resizeObserver?.disconnect()
})
</script>
