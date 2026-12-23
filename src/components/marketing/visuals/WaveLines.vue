<template>
    <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true"></canvas>
</template>

<script setup lang="ts">
/** Vague de fines lignes qui ondulent (illustration « fiabilité » de la section sombre). */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let raf = 0
let running = false
let stop: (() => void) | undefined
let observer: ResizeObserver | undefined

const LINES = 70

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
    ctx.clearRect(0, 0, w, h)
    const k = time * 0.00035
    const gradient = ctx.createLinearGradient(0, 0, w, 0)
    gradient.addColorStop(0, 'rgba(251,146,60,0)')
    gradient.addColorStop(0.2, 'rgba(251,146,60,0.55)')
    gradient.addColorStop(0.5, 'rgba(236,72,153,0.7)')
    gradient.addColorStop(0.8, 'rgba(139,92,246,0.7)')
    gradient.addColorStop(1, 'rgba(86,42,230,0.05)')
    ctx.strokeStyle = gradient
    ctx.lineWidth = 1
    for (let i = 0; i < LINES; i++) {
        const p = i / (LINES - 1)
        ctx.beginPath()
        for (let x = 0; x <= w; x += 8) {
            const u = x / w
            // Enveloppe : la vague s'ouvre vers la droite et se resserre au centre
            const spread = Math.sin(Math.PI * u) ** 1.4
            const amp = h * 0.32 * spread
            const y = h * 0.55
                + Math.sin(u * 5.2 + k + p * 1.6) * amp * (p - 0.5) * 1.6
                + Math.sin(u * 2.1 - k * 0.7) * h * 0.12 * spread
                - u * h * 0.12
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
        }
        ctx.stroke()
    }
}

onMounted(() => {
    const canvas = canvasRef.value
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const resize = () => {
        const rect = canvas.getBoundingClientRect()
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        canvas.width = Math.max(1, Math.round(rect.width * ratio))
        canvas.height = Math.max(1, Math.round(rect.height * ratio))
        draw(ctx, canvas.width, canvas.height, performance.now())
    }
    observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (prefersReducedMotion()) return
    let last = 0
    const loop = (now: number) => {
        if (now - last > 33) {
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

onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    stop?.()
    observer?.disconnect()
})
</script>
