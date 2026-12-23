<template>
    <DocCode :code="code" :tabs="languages" v-model:active-tab="language" label="Langage" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import DocCode from './DocCode.vue'
import { buildExample, type DocEndpoint, type DocLanguage } from '../../../data/apiDocs'

const props = defineProps<{ endpoint: DocEndpoint }>()

const BASE_LANGUAGES = [
    { label: 'cURL', value: 'curl' },
    { label: 'JavaScript', value: 'javascript' },
]

// L'onglet JSON (corps seul) n'a de sens que pour les requêtes avec un corps.
const languages = computed(() =>
    props.endpoint.body ? [...BASE_LANGUAGES, { label: 'JSON', value: 'json' }] : BASE_LANGUAGES,
)
const language = ref<string>('curl')
const code = computed(() => buildExample(props.endpoint, language.value as DocLanguage))
</script>
