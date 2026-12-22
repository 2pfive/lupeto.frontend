<template>
    <!-- relative : garde les éléments positionnés du tableau dans la zone qui défile -->
    <div class="relative max-w-full overflow-x-auto rounded-[6px] border border-[var(--mk-border)]">
        <table class="w-full border-collapse text-left text-[14.5px]">
            <thead class="bg-[var(--mk-bg-soft)]">
                <tr>
                    <th v-for="column in columns" :key="column" scope="col"
                        class="border-b border-[var(--mk-border)] px-4 py-3 text-[13px] font-[600] whitespace-nowrap text-[var(--mk-ink)]">
                        {{ column }}
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(row, rowIndex) in rows" :key="rowIndex" class="align-top">
                    <td v-for="(cell, cellIndex) in row" :key="cellIndex"
                        class="border-b border-[var(--mk-border-soft)] px-4 py-3 leading-[1.55]"
                        :class="cellIndex === 0 ? 'font-[500] whitespace-nowrap text-[var(--mk-ink)]' : 'min-w-[200px] text-[var(--mk-text)]'">
                        <DocText :text="cell" />
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
import DocText from './DocText.vue'

/** Les cellules acceptent des `segments en code` et du **gras**. */
defineProps<{ columns: string[], rows: string[][] }>()
</script>

<style scoped>
tbody tr:last-child td {
    border-bottom: 0;
}
</style>
