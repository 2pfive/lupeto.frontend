<template>
    <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2.5 flex-wrap">
                <MethodBadge :method="endpoint.method" />
                <span class="font-mono text-sm font-bold text-main break-all">{{ endpoint.path }}</span>
                <TagComponent :color="endpoint.authenticated ? 'primary' : 'neutral'">
                    {{ endpoint.authenticated ? 'Token requis' : 'Sans token' }}
                </TagComponent>
            </div>
            <h5 class="text-sm font-extrabold text-main">{{ endpoint.title }}</h5>
            <p class="text-xs text-muted leading-relaxed">{{ endpoint.description }}</p>
        </div>

        <div class="flex flex-col gap-2">
            <span class="text-xs font-bold text-main">{{ endpoint.paramsTitle }}</span>
            <div class="border border-default rounded-xs divide-y divide-[var(--color-border-light)]">
                <div v-for="param in endpoint.params" :key="param.name" class="flex gap-3 px-3 py-2 text-[11px]">
                    <div class="w-40 shrink-0 flex flex-col gap-0.5">
                        <span class="font-mono font-bold text-primary break-all">{{ param.name }}</span>
                        <span class="text-light">
                            {{ param.type }} · {{ param.required ? 'obligatoire' : 'facultatif' }}
                        </span>
                    </div>
                    <span class="text-muted leading-relaxed">{{ param.description }}</span>
                </div>
            </div>
        </div>

        <div class="flex flex-col gap-2">
            <span class="text-xs font-bold text-main">Exemple de requête</span>
            <CodeBlock :code="example" :tabs="LANGUAGES" :active-tab="language"
                @update:tab="language = $event as DocLanguage" />
        </div>

        <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-main">Réponse</span>
                <TagComponent color="success">{{ endpoint.response.status }}</TagComponent>
            </div>
            <CodeBlock :code="endpoint.response.body" label="JSON" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import TagComponent from '../common/tags/TagComponent.vue';
import CodeBlock from './CodeBlock.vue';
import MethodBadge from './MethodBadge.vue';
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
