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
            <h5 class="text-base font-extrabold text-main">{{ endpoint.title }}</h5>
            <p class="text-xs text-muted leading-relaxed max-w-3xl">{{ endpoint.description }}</p>
        </div>

        <div class="flex flex-col gap-2">
            <span class="text-xs font-bold text-main">{{ endpoint.paramsTitle }}</span>
            <ParamsTable :params="endpoint.params" />
        </div>

        <OperatorCodesTable v-if="endpoint.showOperatorCodes" />

        <div class="flex flex-col gap-2">
            <span class="text-xs font-bold text-main">Exemple de requête</span>
            <EndpointExample :endpoint="endpoint" />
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
import TagComponent from '../common/tags/TagComponent.vue';
import CodeBlock from './CodeBlock.vue';
import EndpointExample from './EndpointExample.vue';
import MethodBadge from './MethodBadge.vue';
import OperatorCodesTable from './OperatorCodesTable.vue';
import ParamsTable from './ParamsTable.vue';
import type { DocEndpoint } from '../../data/apiDocs';

defineProps<{
    endpoint: DocEndpoint
}>()
</script>
