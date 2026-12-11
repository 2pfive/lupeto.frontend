<template>
    <div ref="root" class="relative w-72">
        <label
            class="flex items-center gap-2 px-3 py-1.5 rounded-xs border text-light transition-colors"
            :class="isOpen ? 'border-[var(--color-primary)]' : 'border-[var(--color-border)]'">
            <Search :size="14" class="shrink-0" />
            <input ref="input" v-model="query" type="text" role="combobox" autocomplete="off" spellcheck="false"
                placeholder="Rechercher un module…" aria-label="Rechercher un module ou une application"
                :aria-expanded="isOpen" aria-controls="global-search-results" aria-autocomplete="list"
                :aria-activedescendant="isOpen && flat[activeIndex] ? `search-option-${activeIndex}` : undefined"
                @focus="open" @keydown="onKeydown"
                class="flex-1 min-w-0 text-sm text-main placeholder:text-light placeholder:text-xs outline-none bg-transparent" />
            <kbd v-if="!query"
                class="shrink-0 text-[9px] font-semibold flex items-center text-light border border-default rounded-xs px-1.5 py-0.5 leading-none">
                {{ shortcut }}
            </kbd>
            <button v-else type="button" @click="clear" aria-label="Effacer la recherche" class="text-light hover:text-main cursor-pointer">
                <X :size="13" />
            </button>
        </label>

        <Transition name="pop">
            <div v-if="isOpen" id="global-search-results" role="listbox"
                class="absolute left-0 right-0 top-full mt-2 z-40 bg-white border border-default rounded-sm shadow-popup max-h-[420px] overflow-y-auto p-1.5">
                <template v-for="group in groups" :key="group.title">
                    <p class="px-2.5 pt-2 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-light">{{ group.title }}</p>
                    <button v-for="item in group.items" :id="`search-option-${item.index}`" :key="item.key" type="button" role="option"
                        :aria-selected="item.index === activeIndex" @mousemove="activeIndex = item.index" @click="go(item)"
                        class="w-full flex items-center gap-3 px-2.5 py-2 rounded-xs text-left cursor-pointer"
                        :class="item.index === activeIndex ? 'bg-[var(--color-surface-hover)]' : ''">
                        <span class="w-8 h-8 shrink-0 rounded-xs bg-[var(--color-primary-soft)] text-primary flex items-center justify-center">
                            <component :is="item.icon" :size="15" />
                        </span>
                        <span class="flex flex-col min-w-0 leading-tight">
                            <span class="text-xs font-semibold text-main truncate">{{ item.label }}</span>
                            <span class="text-[11px] text-muted truncate">{{ item.description }}</span>
                        </span>
                    </button>
                </template>

                <p v-if="!flat.length" class="px-3 py-6 text-center text-xs text-muted">
                    Aucun résultat pour « {{ query }} ».
                </p>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue';
import { useRouter, type RouteLocationRaw } from 'vue-router';
import { Search, Server, X } from 'lucide-vue-next';
import { useAppStore } from '../../../stores/app-merchant';
import useAuthStore from '../../../stores/auth';
import { normalize, SEARCH_MODULES, searchModules } from '../../../utils/searchIndex';

interface Result {
    key: string
    index: number
    label: string
    description: string
    icon: Component
    to: RouteLocationRaw
}

const MAX_APPS = 5
/** Suggestions affichées avant toute saisie. */
const QUICK_ACCESS = ['dashboard', 'transactions', 'app', 'notifications']

const router = useRouter()
const appStore = useAppStore()
const auth = useAuthStore()

const root = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const query = ref('')
const isOpen = ref(false)
const activeIndex = ref(0)

const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'

const groups = computed(() => {
    const trimmed = query.value.trim()
    const modules = trimmed
        ? searchModules(trimmed)
        : SEARCH_MODULES.filter((m) => QUICK_ACCESS.includes(m.route))

    const words = normalize(trimmed).split(/\s+/).filter(Boolean)
    const apps = words.length
        ? appStore.appList
            .filter((app) => words.every((word) => normalize(`${app.nom} ${app.code}`).includes(word)))
            .slice(0, MAX_APPS)
        : []

    let index = 0
    const result: { title: string; items: Result[] }[] = []
    if (modules.length) {
        result.push({
            title: trimmed ? 'Modules' : 'Accès rapide',
            items: modules.map((m) => ({ key: m.route, index: index++, label: m.label, description: m.description, icon: m.icon, to: { name: m.route } })),
        })
    }
    if (apps.length) {
        result.push({
            title: 'Applications',
            items: apps.map((app) => ({
                key: `app-${app.id}`, index: index++, label: app.nom, description: `${app.code} · ${app.environnement === 'PRODUCTION' ? 'Production' : 'Sandbox'}`,
                icon: Server, to: { name: 'app-details', params: { id: app.id } },
            })),
        })
    }
    return result
})

const flat = computed(() => groups.value.flatMap((g) => g.items))

watch(query, () => { activeIndex.value = 0; isOpen.value = true })

function open() {
    isOpen.value = true
    // les applications ne sont chargées que sur leur page : on les récupère pour pouvoir les chercher
    if (!appStore.appList.length && auth.workspace?.id) appStore.fetchApp(auth.workspace.id).catch(() => undefined)
}

function close() {
    isOpen.value = false
}

function clear() {
    query.value = ''
    input.value?.focus()
}

async function go(item: Result) {
    close()
    query.value = ''
    input.value?.blur()
    await router.push(item.to)
}

function onKeydown(event: KeyboardEvent) {
    const count = flat.value.length
    if (event.key === 'ArrowDown') {
        event.preventDefault()
        isOpen.value = true
        activeIndex.value = count ? (activeIndex.value + 1) % count : 0
    } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        activeIndex.value = count ? (activeIndex.value - 1 + count) % count : 0
    } else if (event.key === 'Enter') {
        const target = flat.value[activeIndex.value]
        if (target) { event.preventDefault(); go(target) }
    } else if (event.key === 'Escape') {
        if (query.value) query.value = ''
        else { close(); input.value?.blur() }
    }
}

const onShortcut = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        input.value?.focus()
    }
}
const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && !root.value?.contains(event.target as Node)) close()
}

onMounted(() => {
    document.addEventListener('keydown', onShortcut)
    document.addEventListener('pointerdown', onPointerDown)
})
onBeforeUnmount(() => {
    document.removeEventListener('keydown', onShortcut)
    document.removeEventListener('pointerdown', onPointerDown)
})
</script>

<style scoped>
.pop-enter-active,
.pop-leave-active {
    transition: opacity 0.15s ease, transform 0.15s ease;
}

.pop-enter-from,
.pop-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
