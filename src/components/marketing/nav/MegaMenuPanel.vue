<template>
    <div class="flex" :class="menu.layout === 'rich' ? 'min-h-[300px]' : ''">
        <div class="min-w-0 flex-1">
            <div class="grid" :style="{ gridTemplateColumns: `repeat(${menu.columns.length}, minmax(0, 1fr))` }">
                <div v-for="(column, index) in menu.columns" :key="column.title" class="px-8 pt-9 pb-10"
                    :class="menu.layout === 'simple' && index > 0 ? 'border-l border-[var(--mk-border-soft)]' : ''">
                    <p class="pb-[14px] text-[14.5px] text-[var(--mk-ink)]"
                        :class="menu.layout === 'rich' ? 'mb-5 border-b border-[var(--mk-border)]' : 'mb-3'">{{ column.title }}</p>
                    <ul class="flex flex-col" :class="menu.layout === 'rich' ? 'gap-[18px]' : 'gap-[10px]'">
                        <li v-for="link in column.links" :key="link.label">
                            <NavAnchor :link="link" class="mk-menu-link group block w-fit" @click="$emit('navigate')">
                                <span class="text-[14.5px] font-[450] text-[var(--mk-brand)] transition-colors group-hover:text-[var(--mk-ink)]">{{ link.label }}</span>
                                <span v-if="link.desc" class="mt-[3px] block max-w-[220px] text-[14.5px] leading-[1.38] text-[var(--mk-text)]">{{ link.desc }}</span>
                            </NavAnchor>
                        </li>
                    </ul>
                </div>
            </div>
            <div v-if="menu.footer" class="border-t border-[var(--mk-border-soft)] px-8 py-[22px]">
                <NavAnchor :link="menu.footer" class="group inline-flex items-center text-[14.5px] font-[450] text-[var(--mk-brand)] hover:text-[var(--mk-ink)]"
                    @click="$emit('navigate')">{{ menu.footer.label }}<MkArrow /></NavAnchor>
            </div>
        </div>

        <aside v-if="menu.aside" class="flex shrink-0 flex-col border-l border-[var(--mk-border-soft)] bg-[var(--mk-bg-soft)] px-8 pt-9 pb-8"
            :class="menu.layout === 'rich' ? 'w-[258px]' : 'w-[25%]'">
            <p class="mb-[22px] text-[14.5px] text-[var(--mk-ink)]">{{ menu.aside.title }}</p>
            <ul class="flex flex-col" :class="menu.layout === 'rich' ? 'gap-[18px]' : 'gap-[10px]'">
                <li v-for="link in menu.aside.links" :key="link.label">
                    <NavAnchor :link="link" class="group block w-fit" @click="$emit('navigate')">
                        <span class="text-[14.5px] font-[450] text-[var(--mk-brand)] group-hover:text-[var(--mk-ink)]">{{ link.label }}</span>
                        <span v-if="link.desc" class="mt-[3px] block text-[14.5px] text-[var(--mk-text)]">{{ link.desc }}</span>
                    </NavAnchor>
                </li>
            </ul>
            <div v-if="menu.aside.card" class="mt-auto overflow-hidden rounded-[6px] border border-[var(--mk-border)] bg-white">
                <div class="mk-menu-card-art h-[72px]" aria-hidden="true"></div>
                <div class="px-4 pt-3 pb-4">
                    <p class="text-[14.5px] font-[500] text-[var(--mk-ink)]">{{ menu.aside.card.title }}</p>
                    <p class="mt-1 text-[14px] leading-[1.4] text-[var(--mk-text)]">{{ menu.aside.card.text }}</p>
                    <NavAnchor :link="menu.aside.card.link" class="group mt-3 inline-flex items-center text-[14.5px] font-[450] text-[var(--mk-brand)] hover:text-[var(--mk-ink)]"
                        @click="$emit('navigate')">{{ menu.aside.card.link.label }}<MkArrow /></NavAnchor>
                </div>
            </div>
        </aside>
    </div>
</template>

<script setup lang="ts">
import NavAnchor from './NavAnchor.vue'
import MkArrow from '../ui/MkArrow.vue'
import type { NavMenu } from './navigation'

defineProps<{ menu: NavMenu }>()
defineEmits<{ navigate: [] }>()
</script>

<style scoped>
.mk-menu-card-art {
    background:
        radial-gradient(120% 140% at 0% 100%, #ff9b5c 0%, transparent 45%),
        radial-gradient(120% 140% at 100% 0%, #3b82f6 0%, transparent 50%),
        linear-gradient(120deg, #9b2cff, #562ae6 55%, #ec4899);
}
</style>
