<template>
    <Teleport to="body">
        <Transition name="mk-mobile">
            <div v-if="open" id="mk-mobile-nav" class="mk-scope fixed inset-0 z-[80] flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true"
                aria-label="Menu" @keydown.esc="emit('close')">
                <div class="flex h-[64px] shrink-0 items-center justify-between px-4">
                    <button v-if="current" type="button" class="flex h-10 items-center gap-1 rounded-[4px] pr-2 text-[16px] text-[var(--mk-ink)]"
                        @click="level = null">
                        <ChevronLeft :size="20" :stroke-width="1.8" class="text-[var(--mk-brand)]" /> {{ current.label }}
                    </button>
                    <RouterLink v-else :to="{ name: 'home' }" aria-label="LupétoPay, accueil" @click="emit('close')">
                        <MkLogo :size="24" />
                    </RouterLink>
                    <button ref="closeRef" type="button" class="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[var(--mk-brand-50)] text-[var(--mk-brand)]"
                        aria-label="Fermer le menu" @click="emit('close')">
                        <X :size="20" :stroke-width="1.8" />
                    </button>
                </div>

                <div class="relative min-h-0 flex-1 overflow-hidden">
                    <Transition :name="current ? 'mk-level-in' : 'mk-level-out'">
                        <!-- Niveau 1 : rubriques -->
                        <div v-if="!current" key="root" class="absolute inset-0 overflow-y-auto px-4 pb-6">
                            <ul>
                                <li v-for="(menu, index) in MENUS" :key="menu.id" class="border-b border-dashed border-[var(--mk-border)]">
                                    <button type="button" class="flex h-[52px] w-full items-center justify-between text-left text-[17px] text-[var(--mk-ink)]"
                                        @click="level = index">
                                        {{ menu.label }}
                                        <ChevronRight :size="18" :stroke-width="1.8" class="text-[var(--mk-brand)]" />
                                    </button>
                                </li>
                                <li v-if="!auth.isAuthenticated" class="border-b border-dashed border-[var(--mk-border)]">
                                    <RouterLink :to="LINKS.login" class="flex h-[52px] items-center text-[17px] text-[var(--mk-ink)]" @click="emit('close')">
                                        Se connecter
                                    </RouterLink>
                                </li>
                            </ul>
                            <RouterLink :to="{ name: 'home', hash: '#produits' }" class="mt-6 block rounded-[6px] border border-[var(--mk-brand-100)] px-5 py-4"
                                @click="emit('close')">
                                <span class="block text-[15px] font-[500] text-[var(--mk-brand)]">Voir tous les produits</span>
                                <span class="mt-0.5 block text-[14.5px] text-[var(--mk-text)]">Encaisser, intégrer, piloter et sécuriser vos paiements</span>
                            </RouterLink>
                        </div>

                        <!-- Niveau 2 : contenu d'une rubrique -->
                        <div v-else :key="current.id" class="absolute inset-0 overflow-y-auto px-4 pb-6">
                            <section v-for="column in sections" :key="column.title" class="border-b border-dashed border-[var(--mk-border)] py-5 last:border-0">
                                <h3 class="mb-3 text-[14.5px] text-[var(--mk-muted)]">{{ column.title }}</h3>
                                <ul class="flex flex-col gap-4">
                                    <li v-for="link in column.links" :key="link.label">
                                        <NavAnchor :link="link" class="block" @click="emit('close')">
                                            <span class="text-[16px] font-[450] text-[var(--mk-brand)]">{{ link.label }}</span>
                                            <span v-if="link.desc" class="mt-0.5 block text-[14.5px] text-[var(--mk-text)]">{{ link.desc }}</span>
                                        </NavAnchor>
                                    </li>
                                </ul>
                            </section>
                        </div>
                    </Transition>
                </div>

                <div class="flex shrink-0 flex-col gap-2 border-t border-[var(--mk-border-soft)] p-4">
                    <template v-if="auth.isAuthenticated">
                        <MkButton :to="LINKS.dashboard" block arrow>Tableau de bord</MkButton>
                    </template>
                    <template v-else>
                        <MkButton :to="LINKS.register" block arrow>Créer un compte</MkButton>
                        <MkButton :to="LINKS.login" block variant="secondary">Se connecter</MkButton>
                    </template>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import useAuthStore from '../../../stores/auth'
import MkLogo from '../ui/MkLogo.vue'
import MkButton from '../ui/MkButton.vue'
import NavAnchor from './NavAnchor.vue'
import { MENUS } from './navigation'
import { LINKS } from '../links'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const auth = useAuthStore()
const level = ref<number | null>(null)
const closeRef = ref<HTMLButtonElement | null>(null)

const current = computed(() => (level.value === null ? null : MENUS[level.value]))
const sections = computed(() => {
    const menu = current.value
    if (!menu) return []
    return menu.aside ? [...menu.columns, menu.aside] : menu.columns
})

function lockScroll(locked: boolean) {
    document.documentElement.style.overflow = locked ? 'hidden' : ''
}

watch(() => props.open, async (isOpen) => {
    lockScroll(isOpen)
    if (isOpen) {
        level.value = null
        await nextTick()
        closeRef.value?.focus()
    }
})

onBeforeUnmount(() => lockScroll(false))
</script>

<style scoped>
.mk-mobile-enter-active,
.mk-mobile-leave-active {
    transition: opacity 200ms var(--mk-ease), transform 250ms var(--mk-ease);
}

.mk-mobile-enter-from,
.mk-mobile-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}

.mk-level-in-enter-active,
.mk-level-in-leave-active,
.mk-level-out-enter-active,
.mk-level-out-leave-active {
    transition: opacity 220ms var(--mk-ease), transform 280ms var(--mk-ease);
}

.mk-level-in-enter-from,
.mk-level-out-leave-to {
    opacity: 0;
    transform: translateX(32px);
}

.mk-level-in-leave-to,
.mk-level-out-enter-from {
    opacity: 0;
    transform: translateX(-32px);
}
</style>
