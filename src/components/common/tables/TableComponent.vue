<template>
    <div class="w-full overflow-x-auto">
        <table class="w-full text-sm border-collapse">
            <thead>
                <tr class="border-b border-[var(--color-border)]">
                    <th v-for="col in columns" :key="col.key"
                        class="text-left text-[11px] font-semibold text-light uppercase tracking-wide px-4 py-3 whitespace-nowrap">
                        <div class="flex items-center gap-1">
                            <span>{{ col.label }}</span>
                            <LucidIcon v-if="col.sortable" name="ChevronDown" :size="12" />
                        </div>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(row, index) in rows" :key="rowKey ? row[rowKey] : index"
                    class="border-b border-[var(--color-border-light)] last:border-b-0 hover:bg-[var(--color-surface-hover)] transition-colors">
                    <td v-for="col in columns" :key="col.key" class="px-4 py-3 text-xs text-main font-bold align-middle whitespace-nowrap">
                        <slot :name="col.key" :row="row" :value="row[col.key]" :index="index">
                            {{ row[col.key] }}
                        </slot>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';

export interface TableColumn {
    key: string
    label: string
    sortable?: boolean
}

defineProps<{
    columns: TableColumn[]
    rows: Record<string, any>[]
    rowKey?: string
}>()
</script>
