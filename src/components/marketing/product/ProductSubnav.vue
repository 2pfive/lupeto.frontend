<template>
    <!-- Sous-navigation d'une page produit : collante, section active suivie au défilement (modèle stripe.com/fr/payments) -->
    <nav class="mk-subnav sticky top-0 z-40 border-b border-[var(--mk-border-soft)]" :aria-label="`Sections : ${title}`">
        <div class="mk-container flex h-[56px] items-center gap-6">
            <RouterLink :to="{ hash: '' }" class="shrink-0 text-[15px] font-[500] text-[var(--mk-brand)]" @click="toTop">{{ title }}</RouterLink>
            <ul class="mk-subnav-list -mr-4 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-4 md:justify-end">
                <li v-for="item in items" :key="item.id ?? item.label">
                    <RouterLink v-if="item.to" :to="item.to" class="mk-subnav-link">{{ item.label }}</RouterLink>
                    <a v-else-if="item.href" :href="item.href" target="_blank" rel="noopener"
                        class="mk-subnav-link">{{ item.label }}</a>
                    <RouterLink v-else :to="{ hash: `#${item.id}` }" class="mk-subnav-link"
                        :class="{ 'is-active': active === item.id }"
                        :aria-current="active === item.id ? 'location' : undefined">{{ item.label }}</RouterLink>
                </li>
            </ul>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

export interface SubnavItem { id?: string, label: string, href?: string, to?: RouteLocationRaw }

const props = defineProps<{ title: string, items: SubnavItem[] }>()
const active = ref<string | null>(null)
let observer: IntersectionObserver | undefined

function toTop(event: MouseEvent) {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
    const ids = props.items.map((item) => item.id).filter((id): id is string => !!id)
    const visible = new Map<string, boolean>()
    // Une section est « active » quand elle traverse la bande située juste sous la sous-navigation.
    observer = new IntersectionObserver((entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting)
        active.value = ids.find((id) => visible.get(id)) ?? null
    }, { rootMargin: '-80px 0px -60% 0px' })
    for (const id of ids) {
        const el = document.getElementById(id)
        if (el) observer.observe(el)
    }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.mk-subnav {
    background: rgba(255, 255, 255, 0.86);
    backdrop-filter: saturate(180%) blur(12px);
    -webkit-backdrop-filter: saturate(180%) blur(12px);
}

.mk-subnav-list {
    scrollbar-width: none;
}

.mk-subnav-list::-webkit-scrollbar {
    display: none;
}

.mk-subnav-link {
    display: block;
    white-space: nowrap;
    border-radius: 4px;
    padding: 6px 12px;
    font-size: 15px;
    font-weight: 450;
    color: var(--mk-text);
    transition: color 0.2s var(--mk-ease), background-color 0.2s var(--mk-ease);
}

.mk-subnav-link:hover {
    color: var(--mk-ink);
    background: var(--mk-bg-soft);
}

.mk-subnav-link.is-active {
    color: var(--mk-brand);
    background: var(--mk-brand-25);
}
</style>
