<template>
    <div ref="root" class="relative">
        <button type="button" @click="toggle" aria-haspopup="dialog" :aria-expanded="isOpen"
            :aria-label="`Notifications (${store.unread} non lues)`"
            class="relative w-9 h-9 flex items-center justify-center rounded-full text-light hover:text-main hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer"
            :class="{ 'bg-[var(--color-surface-hover)] text-main': isOpen }">
            <LucidIcon name="Bell" />
            <span v-if="store.unread"
                class="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {{ store.unread > 9 ? '9+' : store.unread }}
            </span>
        </button>

        <Transition name="pop">
            <div v-if="isOpen" role="dialog" aria-label="Notifications"
                class="absolute right-0 top-full mt-2 w-[380px] max-w-[calc(100vw-2rem)] bg-white border border-default rounded-sm shadow-popup z-50 flex flex-col overflow-hidden">
                <header class="flex items-center justify-between gap-3 px-4 py-3 border-b border-default">
                    <h2 class="text-sm font-bold text-main">Notifications</h2>
                    <button v-if="store.unread" type="button" @click="markAllRead"
                        class="text-xs font-semibold text-primary hover:underline cursor-pointer">Tout marquer comme lu</button>
                </header>

                <div class="max-h-[380px] overflow-y-auto p-1.5">
                    <div v-if="loading" class="flex flex-col gap-1 p-1.5" aria-busy="true">
                        <div v-for="n in 3" :key="n" class="flex gap-3 p-1.5 animate-pulse">
                            <span class="w-9 h-9 rounded-full bg-[var(--color-border-light)]"></span>
                            <span class="flex-1 flex flex-col gap-2 pt-1">
                                <span class="h-2.5 w-2/3 rounded bg-[var(--color-border-light)]"></span>
                                <span class="h-2.5 w-full rounded bg-[var(--color-border-light)]"></span>
                            </span>
                        </div>
                    </div>
                    <div v-else-if="!items.length" class="flex flex-col items-center gap-2 px-6 py-10 text-center">
                        <span class="w-10 h-10 rounded-full bg-[var(--color-background)] text-light flex items-center justify-center">
                            <LucidIcon name="Bell" :size="18" />
                        </span>
                        <p class="text-xs font-semibold text-main">Vous êtes à jour</p>
                        <p class="text-xs text-muted">Les nouveaux événements de votre workspace apparaîtront ici.</p>
                    </div>
                    <NotificationItem v-for="item in items" v-else :key="item.id" :item="item" @open="open" />
                </div>

                <footer class="border-t border-default">
                    <RouterLink :to="{ name: 'notifications' }" @click="isOpen = false"
                        class="block px-4 py-3 text-center text-xs font-semibold text-primary hover:bg-[var(--color-surface-hover)]">
                        Voir toutes les notifications
                    </RouterLink>
                </footer>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import LucidIcon from '../common/icon/LucidIcon.vue';
import NotificationItem from './NotificationItem.vue';
import { useNotificationStore } from '../../stores/notifications';
import { NotificationService, type WorkspaceNotification } from '../../services/notifications';

const PREVIEW_COUNT = 6

const router = useRouter()
const store = useNotificationStore()

const root = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const loading = ref(false)
const items = ref<WorkspaceNotification[]>([])

async function load() {
    loading.value = !items.value.length
    try {
        const { data } = await NotificationService.list(1)
        items.value = data.items.slice(0, PREVIEW_COUNT)
        store.unread = data.unread
    } catch {
        // le compteur de la cloche suffit si le panneau ne peut pas se charger
    } finally {
        loading.value = false
    }
}

function toggle() {
    isOpen.value = !isOpen.value
    if (isOpen.value) load()
}

async function open(item: WorkspaceNotification) {
    isOpen.value = false
    if (!item.read) {
        item.read = true
        store.unread = Math.max(0, store.unread - 1)
        NotificationService.markRead(item.id).catch(() => store.refresh())
    }
    // uniquement un chemin interne
    await router.push(item.link?.startsWith('/') && !item.link.startsWith('//') ? item.link : { name: 'notifications' })
}

async function markAllRead() {
    await NotificationService.markAllRead().catch(() => undefined)
    items.value.forEach((item) => { item.read = true })
    store.unread = 0
}

const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && !root.value?.contains(event.target as Node)) isOpen.value = false
}
const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') isOpen.value = false
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
    store.refresh()
    timer = setInterval(store.refresh, 60_000)
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
    clearInterval(timer)
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.pop-enter-active,
.pop-leave-active {
    transition: opacity 0.15s ease, transform 0.15s ease;
    transform-origin: top right;
}

.pop-enter-from,
.pop-leave-to {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
}
</style>
