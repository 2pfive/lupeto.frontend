<template>
    <nav aria-label="Sommaire de la documentation" class="flex flex-col gap-7">
        <div v-for="group in groups" :key="group.title">
            <p class="px-3 pb-2 text-[13px] font-[600] text-[var(--mk-ink)]">{{ group.title }}</p>
            <ul class="flex flex-col gap-px border-l border-[var(--mk-border)]">
                <li v-for="item in group.items" :key="item.id">
                    <RouterLink :to="{ hash: `#${item.id}` }"
                        class="-ml-px flex items-center gap-2 border-l py-1.5 pr-2 pl-3 text-[14px] leading-[1.4] transition-colors"
                        :class="item.id === activeId
                            ? 'border-[var(--mk-brand)] font-[500] text-[var(--mk-brand)]'
                            : 'border-transparent text-[var(--mk-text)] hover:border-[var(--mk-brand-200)] hover:text-[var(--mk-ink)]'"
                        :aria-current="item.id === activeId ? 'location' : undefined"
                        @click="$emit('navigate')">
                        <DocMethod v-if="item.method" :method="item.method" />
                        <span class="min-w-0">{{ item.label }}</span>
                    </RouterLink>
                </li>
            </ul>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import DocMethod from './DocMethod.vue'
import type { HttpMethod } from '../../../data/apiDocs'

export interface DocsNavGroup {
    title: string
    items: { id: string, label: string, method?: HttpMethod }[]
}

defineProps<{ groups: DocsNavGroup[], activeId: string }>()
defineEmits<{ navigate: [] }>()
</script>
