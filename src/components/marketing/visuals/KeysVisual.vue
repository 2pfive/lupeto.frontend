<template>
    <!-- Clés API d'une application : une par environnement, régénération et révocation -->
    <div ref="rootRef" class="mk-keys-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="420" align="center">
            <div class="absolute top-[40px] left-[36px] w-[488px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between border-b border-[var(--mk-border-soft)] px-5 py-3.5">
                    <div>
                        <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Clés API</p>
                        <p class="mt-0.5 text-[11px] text-[var(--mk-muted)]">Boutique Mwinda</p>
                    </div>
                    <span class="rounded-[4px] px-2.5 py-1 text-[11.5px] text-[var(--mk-brand)] ring-1 ring-[var(--mk-brand-200)]">Nouvelle clé</span>
                </div>
                <ul class="px-5 py-1.5">
                    <li v-for="(key, index) in keys" :key="key.id" class="flex items-center gap-3 border-b border-[var(--mk-border-soft)] py-3.5 last:border-0">
                        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px]"
                            :class="key.env === 'Production' ? 'bg-[#e8f7ee] text-[#16803c]' : 'bg-[#fff3e6] text-[#b45a09]'">
                            <KeyRound :size="15" />
                        </span>
                        <div class="min-w-0 flex-1">
                            <p class="mk-mono truncate text-[12px] text-[var(--mk-ink)]" :class="{ 'line-through opacity-50': key.status === 'Révoquée' }">{{ key.masked }}</p>
                            <p class="text-[10.5px] text-[var(--mk-muted)]">{{ key.env }} · {{ key.when }}</p>
                        </div>
                        <span class="rounded-full px-2 py-0.5 text-[11px] transition-colors duration-500"
                            :class="key.status === 'Active' ? 'bg-[#e8f7ee] text-[#16803c]' : 'bg-[#fdecec] text-[#c42b2b]'">{{ key.status }}</span>
                        <span v-if="index === 0" class="sr-only">Clé de production</span>
                    </li>
                </ul>
            </div>
            <div class="absolute top-[300px] left-[196px] w-[328px] rounded-[6px] bg-[var(--mk-dark)] px-4 py-3 mk-shadow">
                <p class="mk-mono text-[11.5px] text-[var(--mk-dark-muted)]">POST /auth/api-keys/token</p>
                <p class="mk-mono mt-1 text-[12px]" :class="revoked ? 'text-[#ff9b9b]' : 'text-[#8ee6b0]'">
                    {{ revoked ? '401 · clé révoquée, token refusé' : '200 · token valable 15 min' }}
                </p>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { KeyRound } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const rootRef = ref<HTMLElement | null>(null)
const revoked = ref(false)

const keys = computed(() => [
    { id: 1, masked: 'LPPRD-9f3a…e21c', env: 'Production', when: 'utilisée aujourd’hui', status: 'Active' },
    { id: 2, masked: 'LPSDX-7c1e…a42b', env: 'Sandbox', when: 'utilisée hier', status: 'Active' },
    { id: 3, masked: 'LPSDX-41d0…5f8e', env: 'Sandbox', when: 'créée le 2 déc.', status: revoked.value ? 'Révoquée' : 'Active' },
])

let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

onMounted(() => {
    if (!rootRef.value || prefersReducedMotion()) return
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (visible) timer = setInterval(() => (revoked.value = !revoked.value), 2600)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-keys-bg {
    background:
        radial-gradient(70% 80% at 100% 0%, rgba(86, 42, 230, 0.15), transparent 70%),
        radial-gradient(60% 70% at 0% 100%, rgba(59, 130, 246, 0.12), transparent 70%),
        var(--mk-bg-soft);
}
</style>
