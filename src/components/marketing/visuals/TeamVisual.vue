<template>
    <!-- Invitation d'un membre et rôles du workspace (Propriétaire, Administrateur, Développeur) -->
    <div ref="rootRef" class="mk-team-bg relative overflow-hidden rounded-[6px]">
        <MkStage :width="560" :height="440" align="center">
            <div class="absolute top-[36px] left-[36px] w-[488px] rounded-[8px] bg-white mk-shadow-sm ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-center justify-between border-b border-[var(--mk-border-soft)] px-5 py-3.5">
                    <p class="text-[13px] font-[500] text-[var(--mk-ink)]">Membres du workspace</p>
                    <span class="rounded-[4px] bg-[var(--mk-brand)] px-2.5 py-1 text-[11.5px] text-white">Inviter</span>
                </div>
                <ul class="px-5 py-1.5">
                    <li v-for="(member, index) in MEMBERS" :key="member.name" class="flex items-center gap-3 border-b border-[var(--mk-border-soft)] py-3 last:border-0"
                        :class="index === MEMBERS.length - 1 && invited ? 'mk-team-new' : ''" v-show="index < MEMBERS.length - 1 || invited">
                        <span class="flex h-8 w-8 items-center justify-center rounded-full text-[11.5px] font-[500] text-white" :style="{ background: member.color }">{{ member.initials }}</span>
                        <div class="min-w-0 flex-1">
                            <p class="text-[12.5px] text-[var(--mk-ink)]">{{ member.name }}</p>
                            <p class="text-[11px] text-[var(--mk-muted)]">{{ member.detail }}</p>
                        </div>
                        <span class="rounded-full px-2 py-0.5 text-[11px]" :class="member.tone">{{ member.role }}</span>
                    </li>
                </ul>
            </div>
            <div class="mk-team-invite absolute top-[268px] left-[150px] w-[340px] rounded-[8px] bg-white p-4 mk-shadow ring-1 ring-[var(--mk-border-soft)]"
                :class="{ 'is-sent': invited }">
                <p class="text-[12.5px] font-[500] text-[var(--mk-ink)]">Inviter un membre</p>
                <div class="mt-3 grid grid-cols-[1fr_118px] gap-2 text-[11.5px]">
                    <span class="mk-mono truncate rounded-[4px] px-2.5 py-1.5 text-[var(--mk-ink)] ring-1 ring-[var(--mk-border)]">awa@mwinda.cg</span>
                    <span class="flex items-center justify-between rounded-[4px] px-2.5 py-1.5 text-[var(--mk-ink)] ring-1 ring-[var(--mk-border)]">Développeur <ChevronDown :size="12" /></span>
                </div>
                <p class="mt-3 flex items-center gap-1.5 text-[11.5px]" :class="invited ? 'text-[#16803c]' : 'text-[var(--mk-muted)]'">
                    <component :is="invited ? Check : Send" :size="12" />{{ invited ? 'Invitation envoyée' : 'Envoyer l’invitation' }}
                </p>
            </div>
        </MkStage>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, ChevronDown, Send } from 'lucide-vue-next'
import MkStage from '../ui/MkStage.vue'
import { prefersReducedMotion, watchVisibility } from '../reveal'

const MEMBERS = [
    { name: 'Grâce Mbemba', initials: 'GM', detail: 'grace@mwinda.cg', role: 'Propriétaire', color: '#562ae6', tone: 'bg-[var(--mk-brand-50)] text-[var(--mk-brand)]' },
    { name: 'Junior Okemba', initials: 'JO', detail: 'junior@mwinda.cg', role: 'Administrateur', color: '#ec4899', tone: 'bg-[#fdf0f7] text-[#b8327a]' },
    { name: 'Awa Ndinga', initials: 'AN', detail: 'Invitation en attente', role: 'Développeur', color: '#3b82f6', tone: 'bg-[#eef3ff] text-[#2f5fd0]' },
]

const rootRef = ref<HTMLElement | null>(null)
const invited = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
let stop: (() => void) | undefined

onMounted(() => {
    if (!rootRef.value) return
    if (prefersReducedMotion()) {
        invited.value = true
        return
    }
    stop = watchVisibility(rootRef.value, (visible) => {
        clearInterval(timer)
        if (visible) timer = setInterval(() => (invited.value = !invited.value), 2600)
    })
})

onBeforeUnmount(() => {
    clearInterval(timer)
    stop?.()
})
</script>

<style scoped>
.mk-team-bg {
    background:
        radial-gradient(70% 80% at 0% 100%, rgba(236, 72, 153, 0.13), transparent 70%),
        radial-gradient(60% 70% at 100% 0%, rgba(86, 42, 230, 0.13), transparent 70%),
        var(--mk-bg-soft);
}

.mk-team-new {
    animation: mk-team-in 0.5s var(--mk-ease) both;
}

@keyframes mk-team-in {
    from { opacity: 0; transform: translateY(-6px); }
    to { opacity: 1; transform: none; }
}

.mk-team-invite {
    transition: transform 0.6s var(--mk-ease), opacity 0.6s var(--mk-ease);
}

.mk-team-invite.is-sent {
    transform: translateY(40px);
    opacity: 0.85;
}
</style>
