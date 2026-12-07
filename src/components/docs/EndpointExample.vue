<template>
    <CodeBlock :code="example" :tabs="LANGUAGES" :active-tab="language" @update:tab="language = $event as DocLanguage" />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import CodeBlock from './CodeBlock.vue';
import { buildExample, type DocEndpoint, type DocLanguage } from '../../data/apiDocs';

const props = defineProps<{
    endpoint: DocEndpoint
}>()

const LANGUAGES = [
    { label: 'cURL', value: 'curl' },
    { label: 'JavaScript', value: 'javascript' },
]

const language = ref<DocLanguage>('curl')
const example = computed(() => buildExample(props.endpoint, language.value))
</script>
