<template>
    <!-- Fiche d'un endpoint : description à gauche, exemple et réponse à droite (≥ 1280 px), comme la référence stripe.com/docs/api -->
    <section :id="id" class="border-t border-[var(--mk-border-soft)] pt-12">
        <p class="mb-2 text-[14px] font-[500] text-[var(--mk-brand)]">Référence de l'API</p>
        <h2 class="mk-h3">{{ endpoint.title }}</h2>
        <div class="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
            <div class="flex min-w-0 flex-col gap-5">
                <DocEndpointLine :endpoint="endpoint" />
                <DocParagraph :text="endpoint.description" />
                <DocSubheading>{{ endpoint.paramsTitle }}</DocSubheading>
                <DocParams :params="endpoint.params" />
                <DocOperatorCodes v-if="endpoint.showOperatorCodes" />
                <slot />
            </div>
            <div class="flex min-w-0 flex-col gap-4 xl:sticky xl:top-[96px]">
                <DocExample :endpoint="endpoint" />
                <DocCode :code="endpoint.response.body" :label="`Réponse · ${endpoint.response.status}`" />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import DocCode from './DocCode.vue'
import DocEndpointLine from './DocEndpointLine.vue'
import DocExample from './DocExample.vue'
import DocOperatorCodes from './DocOperatorCodes.vue'
import DocParagraph from './DocParagraph.vue'
import DocParams from './DocParams.vue'
import DocSubheading from './DocSubheading.vue'
import type { DocEndpoint } from '../../../data/apiDocs'

defineProps<{ id: string, endpoint: DocEndpoint }>()
</script>
