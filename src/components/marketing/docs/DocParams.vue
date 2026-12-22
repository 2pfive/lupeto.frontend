<template>
    <!-- Paramètres en liste, comme la référence stripe.com/docs/api : nom, type et caractère requis, puis description -->
    <ul class="border-t border-[var(--mk-border)]">
        <li v-for="param in params" :key="param.name" class="border-b border-[var(--mk-border-soft)] py-4">
            <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <code class="mk-mono text-[14px] font-[600] break-all text-[var(--mk-ink)]">{{ param.name }}</code>
                <span class="text-[13px] text-[var(--mk-muted)]">{{ param.type }}</span>
                <span v-if="param.required" class="text-[12px] font-[500] text-[#b45a09]">Obligatoire</span>
                <span v-else class="text-[12px] text-[var(--mk-quiet)]">Facultatif</span>
            </div>
            <p class="mt-1.5 text-[15px] leading-[1.6] text-[var(--mk-text)]"><DocText :text="param.description" /></p>
        </li>
    </ul>
</template>

<script setup lang="ts">
import DocText from './DocText.vue'
import type { DocParam } from '../../../data/apiDocs'

defineProps<{ params: DocParam[] }>()
</script>
