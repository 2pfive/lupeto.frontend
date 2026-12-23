<template>
    <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
/** Faisceau de rayons qui jaillit du bas de la section (équivalent de l'illustration de la référence). */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const props = defineProps<{ dark?: boolean }>()
const canvasRef = ref<HTMLCanvasElement | null>(null)

interface Ray { angle: number, length: number, dot: number, speed: number, phase: number, hue: number }
let rays: Ray[] = []
let raf = 0
let running = false
let stop: (() => void) | undefined
let observer: ResizeObserver | undefined
let redraw: (() => void) | undefined

function seed() {
    // Pseudo-aléatoire stable : le dessin est le même à chaque chargement
    let s = 7
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    rays = Array.from({ length: 150 }, () => ({
        angle: Math.PI * (0.06 + rand() * 0.88),
        length: 0.35 + rand() * 0.65,
        dot: 0.4 + rand() * 0.6,
        speed: 0.2 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
        hue: rand(),
    }))
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
    ctx.clearRect(0, 0, w, h)
    const ox = w / 2
    const oy = h * 1.02
    const reach = Math.min(w * 0.55, h * 1.25)
    for (const ray of rays) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.0012 * ray.speed + ray.phase)
        const len = reach * ray.length
        const x = ox + Math.cos(ray.angle) * len * 1.25
        const y = oy - Math.sin(ray.angle) * len
        const color = ray.hue < 0.6 ? (props.dark ? '139,104,242' : '86,42,230') : (props.dark ? '96,165,250' : '59,130,246')
        const gradient = ctx.createLinearGradient(ox, oy, x, y)
        gradient.addColorStop(0, `rgba(${color},${0.5 * twinkle})`)
        gradient.addColorStop(1, `rgba(${color},0.02)`)
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(ox, oy)
        ctx.lineTo(x, y)
        ctx.stroke()
        // Point lumineux le long du rayon
        const px = ox + (x - ox) * ray.dot
        const py = oy + (y - oy) * ray.dot
        ctx.fillStyle = `rgba(${color},${0.35 + 0.6 * twinkle})`
        ctx.beginPath()
        ctx.arc(px, py, 1.8, 0, Math.PI * 2)
        ctx.fill()
    }
}

onMounted(() => {
    const canvas = canvasRef.value
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    seed()

    redraw = () => draw(ctx, canvas.width, canvas.height, performance.now())
    const resize = () => {
        const rect = canvas.getBoundingClientRect()
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.max(1, Math.round(rect.width * ratio))
        canvas.height = Math.max(1, Math.round(rect.height * ratio))
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        redraw?.()
    }
    observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    if (prefersReducedMotion()) return
    let last = 0
    const loop = (now: number) => {
        if (now - last > 50) {
            last = now
            draw(ctx, canvas.width, canvas.height, now)
        }
        raf = requestAnimationFrame(loop)
    }
    stop = watchVisibility(canvas, (visible) => {
        if (visible && !running) {
            running = true
            raf = requestAnimationFrame(loop)
        } else if (!visible && running) {
            running = false
            cancelAnimationFrame(raf)
        }
    })
})

watch(() => props.dark, () => redraw?.())

onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    stop?.()
    observer?.disconnect()
})
</script>
