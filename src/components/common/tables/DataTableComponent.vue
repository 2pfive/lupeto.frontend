<template>
    <div class="w-full bg-white border border-default rounded-xs flex flex-col">
        <div class="flex items-center justify-between gap-3 p-5 pb-4 flex-wrap">
            <span class="text-sm font-bold text-main">{{ title }}</span>
            <div class="flex items-center gap-2 flex-wrap">
                <slot name="filters" />
            </div>
        </div>

        <div class="px-5 pb-4 flex items-center gap-2">
            <label
                class="flex-1 flex items-center gap-2 px-3 py-2 rounded-xs border border-default text-light focus-within:border-[var(--color-primary)] transition-colors">
                <LucidIcon name="Search" :size="14" class="shrink-0" />
                <input v-model="searchQuery" type="text" :placeholder="searchPlaceholder"
                    class="flex-1 min-w-0 text-xs text-main placeholder:text-light placeholder:text-xs outline-none" />
            </label>
            <slot name="search-actions">
                <button type="button"
                    class="w-9 h-9 shrink-0 flex items-center justify-center rounded-xs border border-default text-light hover:text-main hover:bg-[var(--color-surface-hover)] transition-colors">
                    <LucidIcon name="SlidersHorizontal" :size="14" />
                </button>
            </slot>
        </div>

        <div class="w-full overflow-x-auto">
            <div v-if="loading" class="min-h-60 w-full flex items-center justify-center">
                <BlocksWave />
            </div>
            <table v-else class="w-full text-sm border-collapse">
                <thead class="bg-[var(--color-background)] border-y border-default">
                    <tr>
                        <th v-for="col in columns" :key="col.key"
                            class="text-left text-[10.5px] font-bold text-light uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                            {{ col.label }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(row, index) in paginatedRows" :key="rowKey ? row[rowKey] : index"
                        class="border-b border-[var(--color-border-light)] last:border-b-0 hover:bg-[var(--color-surface-hover)] transition-colors"
                        :class="{ 'cursor-pointer': rowsClickable }" @click="handleRowClick(row, $event)">
                        <td v-for="col in columns" :key="col.key"
                            class="px-5 py-3 text-xs text-main font-semibold align-middle whitespace-nowrap">
                            <slot :name="col.key" :row="row" :value="row[col.key]" :index="index">{{ row[col.key] }}
                            </slot>
                        </td>
                    </tr>
                    <tr v-if="!paginatedRows.length">
                        <td :colspan="columns.length" class="px-5 py-12 text-center text-xs text-light font-semibold">
                            {{ emptyText }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="flex items-center justify-end gap-4 px-5 py-3 border-t border-default flex-wrap">
            <div class="flex items-center gap-1">
                <button type="button" class="pager-btn" :disabled="currentPage === 1" @click="goTo(currentPage - 1)"
                    aria-label="Page précédente">
                    <LucidIcon name="ChevronLeft" :size="14" />
                </button>
                <template v-for="(item, i) in pageItems" :key="i">
                    <span v-if="item === '...'"
                        class="w-7 h-7 flex items-center justify-center text-xs text-light">…</span>
                    <button v-else type="button" class="pager-btn" :class="{ 'pager-btn-active': item === currentPage }"
                        @click="goTo(item)">{{ item }}</button>
                </template>
                <button type="button" class="pager-btn" :disabled="currentPage === totalPages"
                    @click="goTo(currentPage + 1)" aria-label="Page suivante">
                    <LucidIcon name="ChevronRight" :size="14" />
                </button>
            </div>
            <label class="relative inline-flex items-center">
                <select v-model.number="internalPageSize"
                    class="appearance-none cursor-pointer text-xs font-semibold text-muted border border-default rounded-xs pl-3 pr-7 py-1.5 bg-white outline-none hover:border-[var(--color-primary)] transition-colors">
                    <option v-for="size in pageSizeOptions" :key="size" :value="size">{{ size }} / page</option>
                </select>
                <LucidIcon name="ChevronDown" :size="12" class="pointer-events-none absolute right-2 text-light" />
            </label>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import type { TableColumn } from './TableComponent.vue';
import BlocksWave from '../loaders/BlocksWave.vue';

const props = withDefaults(defineProps<{
    columns: TableColumn[]
    rows: Record<string, any>[]
    rowKey?: string
    title?: string
    searchPlaceholder?: string
    searchKeys?: string[]
    pageSize?: number
    pageSizeOptions?: number[]
    emptyText?: string
    rowsClickable?: boolean;
    loading?: boolean
}>(), {
    title: '',
    searchPlaceholder: 'Rechercher...',
    pageSize: 10,
    pageSizeOptions: () => [10, 20, 50],
    emptyText: 'Aucun résultat.',
    rowsClickable: false,
    loading: false,
})

const emit = defineEmits<{
    'row-click': [row: Record<string, any>]
}>()

const searchQuery = ref('')
const currentPage = ref(1)
const internalPageSize = ref(props.pageSize)

watch(() => props.pageSize, (value) => { internalPageSize.value = value })
watch(searchQuery, () => { currentPage.value = 1 })
watch(() => props.rows, () => { currentPage.value = 1 })
watch(internalPageSize, () => { currentPage.value = 1 })

const filteredRows = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    if (!query) return props.rows
    const keys = props.searchKeys ?? props.columns.map(col => col.key)
    return props.rows.filter(row => keys.some(key => String(row[key] ?? '').toLowerCase().includes(query)))
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / internalPageSize.value)))

const paginatedRows = computed(() => {
    const start = (currentPage.value - 1) * internalPageSize.value
    return filteredRows.value.slice(start, start + internalPageSize.value)
})

const pageItems = computed<(number | string)[]>(() => {
    const total = totalPages.value
    const current = currentPage.value
    const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i)
    if (total <= 7) return range(1, total)
    if (current <= 3) return [...range(1, 3), '...', total]
    if (current >= total - 2) return [1, '...', ...range(total - 2, total)]
    return [1, '...', current, '...', total]
})

function goTo(page: number | string) {
    const target = typeof page === 'number' ? page : Number(page)
    if (Number.isNaN(target)) return
    currentPage.value = Math.min(Math.max(target, 1), totalPages.value)
}

function handleRowClick(row: Record<string, any>, event: MouseEvent) {
    if (!props.rowsClickable) return
    if ((event.target as HTMLElement).closest('[data-no-row-click]')) return
    emit('row-click', row)
}
</script>

<style scoped>
.pager-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-xs);
    font-size: 12px;
    font-weight: 600;
    color: var(--color-text-secondary);
    cursor: pointer;
}

.pager-btn:hover:not(:disabled) {
    background: var(--color-surface-hover);
}

.pager-btn:disabled {
    opacity: .4;
    cursor: not-allowed;
}

.pager-btn-active {
    background: var(--color-primary);
    color: #fff;
}

.pager-btn-active:hover {
    background: var(--color-primary) !important;
}
</style>
