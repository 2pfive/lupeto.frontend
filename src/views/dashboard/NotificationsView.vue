<template>
    <main class="w-full flex-1 min-h-0 overflow-y-auto bg-white">
        <div class="w-full max-w-3xl mx-auto px-5 py-6 flex flex-col gap-6">
            <header class="flex items-start justify-between gap-4 flex-wrap">
                <div class="flex flex-col gap-1">
                    <h1 class="text-xl font-bold text-main">Notifications</h1>
                    <p class="text-xs text-muted">Les événements de votre workspace.</p>
                </div>
                <RouterLink :to="{ name: 'settings-notifications' }"
                    class="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-main px-2.5 py-2 rounded-xs hover:bg-[var(--color-surface-hover)] transition-colors">
                    <Settings :size="14" />
                    Préférences
                </RouterLink>
            </header>

            <AlertMessage v-if="error">{{ error }}</AlertMessage>

            <!-- Demandes en attente : actions à traiter en priorité -->
            <section v-if="requests.length" aria-labelledby="pending-title" class="flex flex-col gap-1">
                <h2 id="pending-title" class="px-3 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-light">
                    À traiter · {{ requests.length }}
                </h2>
                <ul class="flex flex-col">
                    <li v-for="request in requests" :key="request.id"
                        class="flex flex-col gap-3 px-3 py-3 rounded-xs bg-[var(--color-surface-hover)]">
                        <div class="flex items-center gap-3">
                            <span class="w-9 h-9 shrink-0 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center">
                                <Rocket :size="16" />
                            </span>
                            <div class="flex-1 min-w-0 flex flex-col">
                                <span class="text-xs font-bold text-main truncate">Mise en production de « {{ request.application.name }} »</span>
                                <span class="text-xs text-muted">Demandée {{ timeAgo(request.created_at) }}</span>
                            </div>
                            <div v-if="auth.isWorkspaceOwner" class="flex items-center gap-2 shrink-0">
                                <button type="button" :disabled="deciding" @click="decide(request.id, 'approve')"
                                    class="text-xs font-semibold text-white bg-primary rounded-xs px-3 py-2 cursor-pointer hover:opacity-90 disabled:opacity-40">Approuver</button>
                                <button type="button" :disabled="deciding" @click="startReject(request.id)"
                                    class="text-xs font-semibold text-main rounded-xs px-3 py-2 cursor-pointer hover:bg-white disabled:opacity-40">Refuser</button>
                            </div>
                            <TagComponent v-else color="warning">En attente du propriétaire</TagComponent>
                        </div>
                        <form v-if="rejectingId === request.id" class="flex gap-2 pl-12" @submit.prevent="decide(request.id, 'reject')">
                            <input v-model="rejectReason" placeholder="Motif du refus (obligatoire)" aria-label="Motif du refus"
                                class="flex-1 min-w-0 text-xs text-main bg-white px-3 py-2 rounded-xs border border-default outline-none focus:border-[var(--color-primary)]" />
                            <button type="submit" :disabled="deciding || !rejectReason.trim()"
                                class="text-xs font-semibold text-white bg-error rounded-xs px-3 py-2 cursor-pointer disabled:opacity-40">Confirmer</button>
                        </form>
                    </li>
                </ul>
            </section>

            <!-- Filtre -->
            <div class="flex items-center justify-between gap-4 border-b border-default">
                <div role="tablist" aria-label="Filtrer les notifications" class="flex gap-5">
                    <button v-for="tab in tabs" :key="tab.value" type="button" role="tab" :aria-selected="filter === tab.value"
                        @click="filter = tab.value"
                        class="relative pb-2.5 text-xs font-semibold cursor-pointer transition-colors"
                        :class="filter === tab.value ? 'text-main' : 'text-muted hover:text-main'">
                        {{ tab.label }}
                        <span v-if="tab.value === 'unread' && store.unread"
                            class="ml-1 px-1.5 py-0.5 rounded-full bg-primary text-white text-[10px]">{{ store.unread }}</span>
                        <span v-if="filter === tab.value" class="absolute -bottom-px left-0 right-0 h-0.5 bg-primary rounded-full"></span>
                    </button>
                </div>
                <button v-if="store.unread" type="button" @click="markAllRead"
                    class="pb-2.5 text-xs font-semibold text-primary hover:underline cursor-pointer">Tout marquer comme lu</button>
            </div>

            <!-- Liste -->
            <div v-if="loading" class="flex flex-col gap-1" aria-busy="true">
                <div v-for="n in 4" :key="n" class="flex gap-3 px-3 py-3 animate-pulse">
                    <span class="w-9 h-9 rounded-full bg-[var(--color-border-light)]"></span>
                    <span class="flex-1 flex flex-col gap-2 pt-1">
                        <span class="h-2.5 w-1/3 rounded bg-[var(--color-border-light)]"></span>
                        <span class="h-2.5 w-3/4 rounded bg-[var(--color-border-light)]"></span>
                    </span>
                </div>
            </div>

            <div v-else-if="!visible.length" class="flex flex-col items-center gap-3 py-16 text-center">
                <span class="w-12 h-12 rounded-full bg-[var(--color-background)] text-light flex items-center justify-center">
                    <BellOff :size="20" />
                </span>
                <div class="flex flex-col gap-1">
                    <p class="text-sm font-semibold text-main">{{ filter === 'unread' ? 'Tout est lu' : 'Aucune notification' }}</p>
                    <p class="text-xs text-muted max-w-xs">
                        {{ filter === 'unread'
                            ? 'Vous avez lu toutes vos notifications.'
                            : 'Les demandes de mise en production, les suppressions d\'applications et les décisions KYC apparaîtront ici.' }}
                    </p>
                </div>
            </div>

            <div v-else class="flex flex-col gap-5">
                <section v-for="group in groups" :key="group.label" :aria-label="group.label" class="flex flex-col gap-1">
                    <h2 class="px-3 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-light">{{ group.label }}</h2>
                    <NotificationItem v-for="item in group.items" :key="item.id" :item="item" @open="open" @remove="remove" />
                </section>

                <button v-if="hasMore" type="button" :disabled="loadingMore" @click="load(page + 1)"
                    class="self-center text-xs font-semibold text-primary px-4 py-2 rounded-xs hover:bg-[var(--color-surface-hover)] cursor-pointer disabled:opacity-50">
                    {{ loadingMore ? 'Chargement…' : 'Afficher plus' }}
                </button>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { BellOff, Rocket, Settings } from 'lucide-vue-next';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import NotificationItem from '../../components/notifications/NotificationItem.vue';
import useAuthStore from '../../stores/auth';
import { useNotificationStore } from '../../stores/notifications';
import { NotificationService, type ProductionRequest, type WorkspaceNotification } from '../../services/notifications';
import { errorMessage } from '../../services/api/request';
import { dayLabel, timeAgo } from '../../utils/notifications';

const router = useRouter()
const auth = useAuthStore()
const store = useNotificationStore()

const tabs = [
    { value: 'all', label: 'Toutes' },
    { value: 'unread', label: 'Non lues' },
] as const

const items = ref<WorkspaceNotification[]>([])
const requests = ref<ProductionRequest[]>([])
const filter = ref<'all' | 'unread'>('all')
const page = ref(1)
const total = ref(0)
const loading = ref(true)
const loadingMore = ref(false)
const deciding = ref(false)
const rejectingId = ref('')
const rejectReason = ref('')
const error = ref('')

const visible = computed(() => filter.value === 'unread' ? items.value.filter((item) => !item.read) : items.value)
const hasMore = computed(() => items.value.length < total.value)

const groups = computed(() => {
    const byDay = new Map<string, WorkspaceNotification[]>()
    for (const item of visible.value) {
        const label = dayLabel(item.created_at)
        byDay.set(label, [...(byDay.get(label) ?? []), item])
    }
    return [...byDay].map(([label, list]) => ({ label, items: list }))
})

async function load(target = 1) {
    if (target > 1) loadingMore.value = true
    try {
        const { data } = await NotificationService.list(target)
        items.value = target === 1 ? data.items : [...items.value, ...data.items]
        total.value = data.total
        page.value = data.page
        store.unread = data.unread
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger les notifications')
    } finally {
        loading.value = false
        loadingMore.value = false
    }
}

async function loadRequests() {
    if (!auth.workspace?.id) return
    try {
        requests.value = (await NotificationService.listProductionRequests(auth.workspace.id)).data
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger les demandes')
    }
}

async function open(item: WorkspaceNotification) {
    if (!item.read) {
        item.read = true
        store.unread = Math.max(0, store.unread - 1)
        NotificationService.markRead(item.id).catch(() => store.refresh())
    }
    // uniquement un chemin interne
    if (item.link?.startsWith('/') && !item.link.startsWith('//') && item.link !== router.currentRoute.value.path) {
        await router.push(item.link)
    }
}

async function remove(item: WorkspaceNotification) {
    const previous = items.value
    items.value = items.value.filter((n) => n.id !== item.id)
    total.value = Math.max(0, total.value - 1)
    if (!item.read) store.unread = Math.max(0, store.unread - 1)
    try {
        await NotificationService.remove(item.id)
    } catch (err) {
        items.value = previous
        if (!item.read) store.unread += 1
        error.value = errorMessage(err, 'Impossible de supprimer la notification')
    }
}

async function markAllRead() {
    try {
        await NotificationService.markAllRead()
        items.value.forEach((item) => { item.read = true })
        store.unread = 0
    } catch (err) {
        error.value = errorMessage(err, "L'opération a échoué")
    }
}

function startReject(id: string) {
    rejectingId.value = id
    rejectReason.value = ''
}

async function decide(id: string, decision: 'approve' | 'reject') {
    deciding.value = true
    error.value = ''
    try {
        await NotificationService.decideProductionRequest(id, decision, decision === 'reject' ? rejectReason.value.trim() : undefined)
        rejectingId.value = ''
        await Promise.all([loadRequests(), load()])
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de traiter la demande')
    } finally {
        deciding.value = false
    }
}

onMounted(() => Promise.all([load(), loadRequests()]))
</script>
