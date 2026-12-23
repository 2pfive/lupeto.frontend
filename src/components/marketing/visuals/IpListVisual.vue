<template>
    <!-- Liste blanche d'IP d'une application : adresses et plages CIDR -->
    <div ref="rootRef" class="mk-ip-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="420" align="center">
            <div class="absolute top-[40px] left-[36px] w-[488px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between border-b border-[var(--mk-border-soft)] px-5 py-3.5">
                    <div>
                        <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Adresses IP autorisées</p>
                        <p class="mt-0.5 text-[11px] text-[var(--mk-muted)]">Boutique Mwinda · Production</p>
                    </div>
                    <span class="rounded-[4px] bg-[var(--mk-brand)] px-2.5 py-1 text-[11.5px] text-white">Ajouter</span>
                </div>
                <ul class="px-5 py-1.5">
                    <li v-for="(entry, index) in visible" :key="entry.ip" class="mk-ip-row flex items-center gap-3 border-b border-[var(--mk-border-soft)] py-3.5 last:border-0"
                        :class="{ 'is-new': index === ENTRIES.length - 1 }">
                        <ShieldCheck :size="15" class="shrink-0 text-[var(--mk-green)]" />
                        <span class="mk-mono w-[170px] shrink-0 text-[12.5px] text-[var(--mk-ink)]">{{ entry.ip }}</span>
                        <span class="flex-1 truncate text-[11.5px] text-[var(--mk-muted)]">{{ entry.label }}</span>
                    </li>
                </ul>
            </div>
            <p class="absolute top-[350px] left-[36px] w-[488px] text-center text-[11.5px] text-[var(--mk-muted)]">
                Une modification peut prendre jusqu’à une minute.
            </p>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ShieldCheck } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const ENTRIES = [
    { ip: '203.0.113.24', label: 'Serveur principal' },
    { ip: '203.0.113.0/28', label: 'Plage du datacenter' },
    { ip: '198.51.100.7', label: 'Serveur de secours' },
]

const rootRef = ref<HTMLElement | null>(null)
const added = ref(true)
const visible = computed(() => (added.value ? ENTRIES : ENTRIES.slice(0, -1)))
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

onMounted(() => {
    if (!rootRef.value || prefersReducedMotion()) return
    stop = watchVisibility(rootRef.value, (isVisible) => {
        clearInterval(timer)
        if (isVisible) timer = setInterval(() => (added.value = !added.value), 2400)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-ip-bg {
    background:
        radial-gradient(70% 80% at 0% 0%, rgba(21, 163, 74, 0.1), transparent 70%),
        radial-gradient(60% 70% at 100% 100%, rgba(86, 42, 230, 0.13), transparent 70%),
        var(--mk-bg-soft);
}

.mk-ip-row.is-new {
    animation: mk-ip-in 0.5s var(--mk-ease) both;
}

@keyframes mk-ip-in {
    from { opacity: 0; transform: translateY(-6px); background: var(--mk-brand-25); }
    to { opacity: 1; transform: none; }
}
</style>
