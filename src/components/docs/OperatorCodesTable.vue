<template>
    <div class="flex flex-col gap-2">
        <span class="text-xs font-bold text-main">Codes opérateur</span>
        <p class="text-[11px] text-muted leading-relaxed max-w-3xl">
            Valeurs acceptées par le champ <code class="font-mono text-primary">operator</code>. S'il est absent,
            l'opérateur est déduit du numéro du payeur. Un opérateur indisponible renvoie
            <code class="font-mono text-primary">422 OPERATOR_NOT_SUPPORTED</code>.
        </p>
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
                    <tr v-for="operator in OPERATOR_DOCS" :key="operator.code"
                        class="border-b border-[var(--color-border-light)] last:border-b-0 align-top">
                        <td class="px-3 py-2.5 whitespace-nowrap font-mono font-bold text-primary">{{ operator.code }}</td>
                        <td class="px-3 py-2.5 whitespace-nowrap text-main font-semibold">{{ operator.name }}</td>
                        <td class="px-3 py-2.5 text-muted">{{ operator.country }}</td>
                        <td class="px-3 py-2.5 whitespace-nowrap text-muted">{{ operator.currency }}</td>
                        <td class="px-3 py-2.5 whitespace-nowrap">
                            <TagComponent :color="operator.available ? 'success' : 'neutral'">
                                {{ operator.available ? 'Disponible' : 'Bientôt disponible' }}
                            </TagComponent>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup lang="ts">
import TagComponent from '../common/tags/TagComponent.vue';
import { OPERATOR_DOCS } from '../../data/apiDocs';

const COLUMNS = ['Code', 'Opérateur', 'Région', 'Devise', 'Disponibilité']
</script>
