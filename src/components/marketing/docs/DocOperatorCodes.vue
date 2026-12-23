<template>
    <DocSubheading>Codes opérateur</DocSubheading>
    <DocParagraph text="Valeurs acceptées par le champ `operator`. S'il est absent, l'opérateur est déduit du numéro du payeur. Un opérateur indisponible renvoie `422 OPERATOR_NOT_SUPPORTED`." />
    <DocTable :columns="['Code', 'Opérateur', 'Région', 'Devise', 'Disponibilité']" :rows="rows" />
</template>

<script setup lang="ts">
import DocParagraph from './DocParagraph.vue'
import DocSubheading from './DocSubheading.vue'
import DocTable from './DocTable.vue'
import { OPERATOR_DOCS } from '../../../data/apiDocs'

const rows = OPERATOR_DOCS.map((operator) => [
    '`' + operator.code + '`',
    operator.name,
    operator.country,
    operator.currency,
    operator.available ? 'Disponible' : 'Bientôt disponible',
])
</script>
