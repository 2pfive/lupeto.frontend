<template>
    <div class="w-full overflow-x-auto border border-default rounded-xs">
        <table class="w-full border-collapse text-[11px]">
            <thead class="bg-[var(--color-background)] border-b border-default">
                <tr>
                    <th v-for="column in COLUMNS" :key="column"
                        class="text-left text-[10px] font-bold text-light uppercase tracking-wide px-3 py-2.5 whitespace-nowrap">
                        {{ column }}
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="param in params" :key="param.name"
                    class="border-b border-[var(--color-border-light)] last:border-b-0 align-top">
                    <td class="px-3 py-2.5 whitespace-nowrap font-mono font-bold text-primary">{{ param.name }}</td>
                    <td class="px-3 py-2.5 whitespace-nowrap text-muted">{{ param.type }}</td>
                    <td class="px-3 py-2.5 whitespace-nowrap">
                        <TagComponent :color="param.required ? 'warning' : 'neutral'">
                            {{ param.required ? 'Obligatoire' : 'Facultatif' }}
                        </TagComponent>
                    </td>
                    <td class="px-3 py-2.5 text-muted leading-relaxed min-w-64">{{ param.description }}</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
import TagComponent from '../common/tags/TagComponent.vue';
import type { DocParam } from '../../data/apiDocs';

defineProps<{
    params: DocParam[]
}>()

const COLUMNS = ['Champ', 'Type', 'Requis', 'Description']
</script>
