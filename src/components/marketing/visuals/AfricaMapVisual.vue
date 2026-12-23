<template>
    <!-- Carte en points : pays configurables pour une application, Brazzaville comme point de départ -->
    <div ref="rootRef" class="mk-map-bg relative h-full">
        <MkStage :width="400" :height="470" align="center">
            <svg class="absolute top-[4px] left-[20px]" width="360" height="384" :viewBox="`0 0 ${AFRICA_VIEWBOX.width} ${AFRICA_VIEWBOX.height}`" aria-hidden="true">
                <g>
                    <circle v-for="(dot, index) in dots" :key="index" :cx="dot.x" :cy="dot.y" :r="dot.hot ? 6.2 : 4.6"
                        :fill="dot.hot ? '#562ae6' : '#c9bcf5'" :opacity="dot.hot ? 0.95 : 0.75" />
                </g>
                <g fill="none" stroke-linecap="round">
                    <path v-for="(arc, index) in arcs" :key="arc.name" :d="arc.d" stroke="url(#mk-arc)" stroke-width="5"
                        class="mk-arc" :style="{ strokeDashoffset: (1 - arc.progress) * 1, opacity: arc.progress > 0 ? 1 : 0 }" pathLength="1"
                        stroke-dasharray="1" :data-index="index" />
                </g>
                <g v-for="city in CITIES" :key="city.name">
                    <circle :cx="city.x" :cy="city.y" r="13" fill="#fff" stroke="#562ae6" stroke-width="6" />
                    <circle v-if="city.hub" :cx="city.x" :cy="city.y" r="13" fill="none" stroke="#562ae6" stroke-width="4" class="mk-pulse" />
                </g>
                <defs>
                    <linearGradient id="mk-arc" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stop-color="#ec4899" />
                        <stop offset="1" stop-color="#562ae6" />
                    </linearGradient>
                </defs>
            </svg>
            <div class="absolute top-[256px] left-[214px] flex items-center gap-2 rounded-[6px] bg-white py-1.5 pr-3 pl-1.5 text-[11px] mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <span class="rounded-[4px] bg-[#ffcb05] px-1 text-[9px] font-[800] text-[#1d1d1b]">MTN</span>
                <span class="mk-mono text-[var(--mk-ink)]">25 000 XAF</span>
            </div>
            <ul class="absolute inset-x-[24px] bottom-[10px] flex flex-wrap justify-center gap-1.5">
                <li v-for="country in countryOptions" :key="country.value"
                    class="flex items-center gap-1.5 rounded-full bg-white/90 py-1 pr-2.5 pl-1.5 text-[10.5px] text-[var(--mk-ink)] ring-1 ring-[var(--mk-border)]">
                    <component :is="country.flag" class="h-3.5 w-3.5" />{{ country.label }}
                </li>
            </ul>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import MkStage from '../ui/MkStage.vue'
import { AFRICA_DOTS, AFRICA_VIEWBOX, project } from './africaDots'
import { countryOptions } from '../../../data/merchantApps'
import { progress, useCycle } from '../motion'

const city = (name: string, lon: number, lat: number, hub = false) => {
    const [x, y] = project(lon, lat)
    return { name, x, y, hub }
}

const CITIES = [
    city('Brazzaville', 15.28, -4.27, true),
    city('Libreville', 9.45, 0.39),
    city('Yaoundé', 11.5, 3.87),
    city('Abidjan', -4.0, 5.36),
    city('Dakar', -17.44, 14.69),
]

// Zones approximatives des pays configurables (centre et rayon dans le repère de la carte)
const ZONES = [
    { lon: 15.2, lat: -0.8, r: 60 },
    { lon: 11.6, lat: -0.6, r: 48 },
    { lon: 12.4, lat: 5.6, r: 66 },
    { lon: -5.5, lat: 7.6, r: 56 },
    { lon: -14.6, lat: 14.4, r: 40 },
].map((zone) => {
    const [x, y] = project(zone.lon, zone.lat)
    return { x, y, r: zone.r }
})

const dots = AFRICA_DOTS.map(([x, y]) => ({
    x, y, hot: ZONES.some((z) => (x - z.x) ** 2 + (y - z.y) ** 2 <= z.r ** 2),
}))

const rootRef = ref<HTMLElement | null>(null)
const t = useCycle(rootRef, 8_000, 7_000)

const hub = CITIES[0]
const arcs = computed(() => CITIES.slice(1).map((target, index) => {
    const mx = (hub.x + target.x) / 2
    const my = (hub.y + target.y) / 2 - Math.hypot(target.x - hub.x, target.y - hub.y) * 0.35
    return {
        name: target.name,
        d: `M${hub.x},${hub.y} Q${mx},${my} ${target.x},${target.y}`,
        progress: progress(t.value, 400 + index * 700, 1_400 + index * 700),
    }
}))
</script>

<style scoped>
.mk-map-bg {
    background: radial-gradient(80% 70% at 50% 45%, #fbf9ff 0%, #fff 60%);
}

.mk-pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: mk-pulse 2.2s var(--mk-ease) infinite;
}

@keyframes mk-pulse {
    from {
        transform: scale(1);
        opacity: 0.8;
    }

    to {
        transform: scale(3.2);
        opacity: 0;
    }
}
</style>
