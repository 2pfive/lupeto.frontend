<template>
    <!-- Opérateurs pris en charge (source : OPERATOR_DOCS de la documentation API) -->
    <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
        <div class="space-y-8">
            <div v-for="(item, index) in POINTS" :key="item.title" v-reveal="index * 80" class="flex gap-4">
                <MkIconTile :icon="item.icon" class="shrink-0" />
                <div>
                    <h3 class="text-[16px] font-[500] text-[var(--mk-ink)]">{{ item.title }}</h3>
                    <p class="mt-1.5 text-[15px] leading-[1.6] text-[var(--mk-muted)]">{{ item.text }}</p>
                </div>
            </div>
        </div>

        <div v-reveal="120">
            <div role="tablist" aria-label="Opérateurs" class="flex gap-1" @keydown="onKey">
                <button v-for="(operator, index) in OPERATOR_DOCS" :id="`op-tab-${operator.code}`" :key="operator.code"
                    ref="tabRefs" type="button" role="tab" :aria-selected="index === selected" :tabindex="index === selected ? 0 : -1"
                    :aria-controls="`op-panel-${operator.code}`" class="rounded-full px-3.5 py-1.5 text-[14px] font-[500] transition-colors"
                    :class="index === selected ? 'bg-[var(--mk-brand)] text-white' : 'text-[var(--mk-text)] hover:bg-white'"
                    @click="selected = index">{{ operator.name }}</button>
            </div>
            <div :id="`op-panel-${current.code}`" role="tabpanel" :aria-labelledby="`op-tab-${current.code}`"
                class="mk-shadow mt-4 rounded-[6px] bg-white p-6 ring-1 ring-[var(--mk-border-soft)]">
                <div class="flex items-start justify-between gap-4">
                    <div>
                        <p class="text-[18px] text-[var(--mk-ink)]">{{ current.name }}</p>
                        <p class="mk-mono mt-1 text-[13px] text-[var(--mk-muted)]">operator : "{{ current.code }}"</p>
                    </div>
                    <span class="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-[500]"
                        :class="current.available ? 'bg-[#e8f7ee] text-[#16803c]' : 'bg-[#fff3e6] text-[#b45a09]'">
                        {{ current.available ? 'Disponible' : 'Bientôt disponible' }}
                    </span>
                </div>
                <dl class="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--mk-border-soft)] pt-5 text-[14px]">
                    <div>
                        <dt class="text-[var(--mk-muted)]">Pays et numéros</dt>
                        <dd class="mt-1 text-[var(--mk-ink)]">{{ current.country }}</dd>
                    </div>
                    <div>
                        <dt class="text-[var(--mk-muted)]">Devise</dt>
                        <dd class="mt-1 text-[var(--mk-ink)]">{{ current.currency }}</dd>
                    </div>
                </dl>
                <div class="mk-mono mt-6 rounded-[4px] bg-[var(--mk-bg-soft)] p-4 text-[12.5px] leading-[1.7] text-[var(--mk-ink)]">
                    <template v-if="current.available">
                        <p><span class="text-[var(--mk-brand)]">201</span> Created</p>
                        <p class="text-[var(--mk-muted)]">"operator": "{{ current.code }}", "status": "PROCESSING"</p>
                    </template>
                    <template v-else>
                        <p><span class="text-[#c42b2b]">422</span> OPERATOR_NOT_SUPPORTED</p>
                        <p class="text-[var(--mk-muted)]">Opérateur pas encore disponible.</p>
                    </template>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Globe2, ScanLine, Wallet } from 'lucide-vue-next'
import MkIconTile from '../ui/MkIconTile.vue'
import { OPERATOR_DOCS } from '../../../data/apiDocs'
import { vReveal } from '../reveal'

const POINTS = [
    { icon: ScanLine, title: 'Opérateur reconnu au numéro', text: 'Vous envoyez le numéro du payeur, LupétoPay en déduit l’opérateur à partir de son préfixe.' },
    { icon: Wallet, title: 'Montants en francs CFA', text: 'Un montant entier, dans la devise de votre application : XAF au Congo.' },
    { icon: Globe2, title: 'Un seul appel pour tous', text: 'Aucun champ opérateur à envoyer : Airtel Money passera par le même appel POST /payment/collections.' },
]

const selected = ref(0)
const current = computed(() => OPERATOR_DOCS[selected.value])
const tabRefs = ref<HTMLButtonElement[]>([])

function onKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const step = event.key === 'ArrowRight' ? 1 : -1
    selected.value = (selected.value + step + OPERATOR_DOCS.length) % OPERATOR_DOCS.length
    tabRefs.value[selected.value]?.focus()
}
</script>
