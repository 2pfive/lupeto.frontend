<template>
    <CodeBlock :code="example" :tabs="languages" :active-tab="language" @update:tab="language = $event as DocLanguage" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import CodeBlock from './CodeBlock.vue';
import { buildExample, type DocEndpoint, type DocLanguage } from '../../data/apiDocs';

const props = defineProps<{
    endpoint: DocEndpoint
}>()

const BASE_LANGUAGES = [
    { label: 'cURL', value: 'curl' },
    { label: 'JavaScript', value: 'javascript' },
]

// L'onglet JSON (corps seul, à copier dans Postman) n'a de sens que pour les requêtes avec un corps.
const languages = computed(() =>
    props.endpoint.body ? [...BASE_LANGUAGES, { label: 'JSON (Postman)', value: 'json' }] : BASE_LANGUAGES
)

const language = ref<DocLanguage>('curl')
const example = computed(() => buildExample(props.endpoint, language.value))
</script>
