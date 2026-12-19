<template>
    <div class="w-full overflow-x-auto border border-default rounded-xs">
        <table class="w-full border-collapse text-[11px]">
            <thead class="bg-[var(--color-background)] border-b border-default">
                <tr>
                    <th v-for="column in columns" :key="column"
                        class="text-left text-[10px] font-bold text-light uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                        {{ column }}
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(row, rowIndex) in rows" :key="rowIndex"
                    class="border-b border-[var(--color-border-light)] last:border-b-0 align-top">
                    <td v-for="(cell, cellIndex) in row" :key="cellIndex"
                        class="px-3 py-2.5 text-muted leading-relaxed"
                        :class="cellIndex === 0 ? 'font-semibold text-main whitespace-nowrap' : ''">
                        <RichText :text="cell" />
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
import RichText from './RichText.vue';

/** Les cellules acceptent des `segments en code`. */
defineProps<{
    columns: string[]
    rows: string[][]
}>()
</script>
