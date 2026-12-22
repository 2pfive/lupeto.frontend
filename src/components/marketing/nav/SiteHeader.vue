<template>
    <header ref="headerRef" class="absolute inset-x-0 top-0 z-50" @pointerleave="scheduleClose" @pointerenter="cancelClose"
        @keydown.esc="closeAndFocus" @focusout="onFocusOut">
        <!-- Voile flouté sur la page quand un menu est ouvert -->
        <div class="mk-backdrop fixed inset-0 -z-10 hidden lg:block" :class="{ 'is-open': activeIndex !== null }" aria-hidden="true"
            @pointerenter="scheduleClose(0)"></div>

        <div class="border-b" :class="activeIndex !== null ? 'border-transparent' : 'border-[var(--mk-header-border,var(--mk-border-soft))]'">
            <!-- Feuille blanche qui accueille la barre et le panneau du menu ouvert -->
            <div class="pointer-events-none absolute inset-x-0 top-[6px] mx-auto hidden max-w-[1264px] lg:block" aria-hidden="true">
                <div class="mk-sheet" :class="{ 'is-open': activeIndex !== null }" :style="{ height: `${sheetHeight}px` }"></div>
            </div>

            <div class="mk-container relative flex h-[76px] items-center">
                <RouterLink :to="{ name: 'home' }" class="mr-7 shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mk-brand)]"
                    aria-label="LupétoPay, accueil">
                    <MkLogo :size="26" />
                </RouterLink>

                <nav class="hidden lg:block" aria-label="Navigation principale">
                    <ul class="flex items-center">
                        <li v-for="(menu, index) in MENUS" :key="menu.id">
                            <button :ref="(el) => (triggers[index] = el as HTMLButtonElement)" type="button"
                                class="mk-trigger flex h-10 items-center gap-1 rounded-[4px] px-3 text-[15px] transition-colors"
                                :class="activeIndex === index ? 'text-[var(--mk-ink)]' : 'text-[var(--mk-text)] hover:text-[var(--mk-ink)]'"
                                :aria-expanded="activeIndex === index" :aria-controls="`mk-menu-${menu.id}`"
                                @pointerenter="onTriggerEnter(index, $event)" @click="toggle(index)">
                                {{ menu.label }}
                                <ChevronDown :size="15" :stroke-width="1.8" class="transition-transform duration-200"
                                    :class="activeIndex === index ? 'rotate-180' : ''" />
                            </button>
                        </li>
                    </ul>
                </nav>

                <div class="ml-auto hidden items-center gap-2 lg:flex">
                    <template v-if="auth.isAuthenticated">
                        <MkButton :to="LINKS.dashboard" size="md" arrow>Tableau de bord</MkButton>
                    </template>
                    <template v-else>
                        <MkButton :to="LINKS.login" size="md" variant="secondary">Se connecter</MkButton>
                        <MkButton :to="LINKS.register" size="md" arrow>Créer un compte</MkButton>
                    </template>
                </div>

                <button type="button" class="ml-auto flex h-10 w-10 items-center justify-center rounded-[4px] bg-[var(--mk-brand-50)] text-[var(--mk-brand)] lg:hidden"
                    aria-label="Ouvrir le menu" :aria-expanded="mobileOpen" aria-controls="mk-mobile-nav" @click="mobileOpen = true">
                    <Menu :size="20" :stroke-width="1.8" />
                </button>
            </div>

            <!-- Panneaux des menus (bureau) -->
            <div class="absolute inset-x-0 top-[70px] mx-auto hidden max-w-[1264px] lg:block">
                <div class="relative overflow-hidden rounded-b-[6px] border-t border-[var(--mk-border-soft)] transition-[height,opacity] duration-300"
                    :class="activeIndex !== null ? 'opacity-100' : 'pointer-events-none opacity-0 border-transparent'"
                    :style="{ height: `${panelHeight}px`, transitionTimingFunction: 'var(--mk-ease)' }">
                    <div v-for="(menu, index) in MENUS" :id="`mk-menu-${menu.id}`" :key="menu.id"
                        :ref="(el) => (panels[index] = el as HTMLElement)"
                        class="mk-panel absolute inset-x-0 top-0" :class="panelState(index)" :inert="activeIndex !== index">
                        <MegaMenuPanel :menu="menu" @navigate="close" />
                    </div>
                </div>
            </div>
        </div>

        <MobileNav :open="mobileOpen" @close="mobileOpen = false" />
    </header>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown, Menu } from 'lucide-vue-next'
import useAuthStore from '../../../stores/auth'
import MkLogo from '../ui/MkLogo.vue'
import MkButton from '../ui/MkButton.vue'
import MegaMenuPanel from './MegaMenuPanel.vue'
import MobileNav from './MobileNav.vue'
import { MENUS } from './navigation'
import { LINKS } from '../links'

const auth = useAuthStore()
const route = useRoute()

const headerRef = ref<HTMLElement | null>(null)
const triggers: HTMLButtonElement[] = []
const panels: HTMLElement[] = []

const activeIndex = ref<number | null>(null)
const previousIndex = ref<number | null>(null)
const panelHeight = ref(0)
const sheetHeight = ref(64)
const mobileOpen = ref(false)

const HEADER_PART = 64
let openTimer: ReturnType<typeof setTimeout> | undefined
let closeTimer: ReturnType<typeof setTimeout> | undefined

function panelState(index: number) {
    if (activeIndex.value === index) return 'is-active'
    if (activeIndex.value === null) return previousIndex.value !== null && index < previousIndex.value ? 'is-before' : 'is-after'
    return index < activeIndex.value ? 'is-before' : 'is-after'
}

async function open(index: number) {
    cancelClose()
    if (activeIndex.value === index) return
    previousIndex.value = activeIndex.value
    activeIndex.value = index
    await nextTick()
    const height = panels[index]?.offsetHeight ?? 0
    panelHeight.value = height
    sheetHeight.value = HEADER_PART + height
}

function close() {
    clearTimeout(openTimer)
    if (activeIndex.value === null) return
    previousIndex.value = activeIndex.value
    activeIndex.value = null
    panelHeight.value = 0
    sheetHeight.value = HEADER_PART
}

function onTriggerEnter(index: number, event: PointerEvent) {
    if (event.pointerType === 'touch') return
    clearTimeout(openTimer)
    // Passage immédiat d'un menu à l'autre ; petite intention avant la première ouverture
    if (activeIndex.value !== null) open(index)
    else openTimer = setTimeout(() => open(index), 90)
}

function toggle(index: number) {
    clearTimeout(openTimer)
    if (activeIndex.value === index) close()
    else open(index)
}

function scheduleClose(delay: number | PointerEvent = 220) {
    clearTimeout(openTimer)
    clearTimeout(closeTimer)
    closeTimer = setTimeout(close, typeof delay === 'number' ? delay : 220)
}

function cancelClose() {
    clearTimeout(closeTimer)
}

function closeAndFocus() {
    const index = activeIndex.value
    close()
    if (index !== null) triggers[index]?.focus()
}

function onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as Node | null
    if (next && headerRef.value?.contains(next)) return
    if (next) close()
}

watch(() => route.fullPath, () => {
    close()
    mobileOpen.value = false
})

onBeforeUnmount(() => {
    clearTimeout(openTimer)
    clearTimeout(closeTimer)
})
</script>

<style scoped>
.mk-backdrop {
    pointer-events: none;
    opacity: 0;
    background: rgba(246, 245, 252, 0.55);
    transition: opacity 250ms var(--mk-ease);
}

/* Le flou n'est appliqué que menu ouvert : un backdrop-filter permanent pèse sur tout le rendu */
.mk-backdrop.is-open {
    pointer-events: auto;
    opacity: 1;
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
}

.mk-sheet {
    border-radius: 6px;
    background: #fff;
    opacity: 0;
    box-shadow:
        0 50px 100px -20px rgba(19, 14, 55, 0.18),
        0 30px 60px -30px rgba(19, 14, 55, 0.22);
    transition: height 300ms var(--mk-ease), opacity 200ms var(--mk-ease);
}

.mk-sheet.is-open {
    opacity: 1;
}

.mk-panel {
    transition: opacity 220ms var(--mk-ease), transform 300ms var(--mk-ease), visibility 0s linear 300ms;
}

.mk-panel.is-active {
    opacity: 1;
    transform: none;
    visibility: visible;
    transition-delay: 0s;
}

.mk-panel.is-before {
    opacity: 0;
    transform: translateX(-28px);
    visibility: hidden;
}

.mk-panel.is-after {
    opacity: 0;
    transform: translateX(28px);
    visibility: hidden;
}

.mk-trigger:focus-visible {
    outline: 2px solid var(--mk-brand);
    outline-offset: 2px;
}
</style>
