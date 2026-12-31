<template>
    <!-- En-tête commun à la documentation publique et à celle du dashboard -->
    <header class="border-b border-[var(--mk-border-soft)] bg-[var(--mk-bg-soft)]">
        <div class="mk-container py-14 lg:py-20">
            <p class="mk-hero-in text-[15px] font-[500] text-[var(--mk-brand)]" style="--d: 0ms">{{ eyebrow }}</p>
            <h1 class="mk-display mk-hero-in mt-4 max-w-[820px]" style="--d: 80ms">
                {{ title }}
                <span class="mk-tone">{{ tone }}</span>
            </h1>
            <div class="mk-hero-in mt-8 flex flex-col gap-2 sm:flex-row sm:items-center" style="--d: 160ms">
                <slot />
            </div>

            <dl class="mk-hero-in mt-12 grid gap-3 md:grid-cols-3" style="--d: 240ms">
                <div class="flex min-w-0 flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                    <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                        <Globe :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />URL de base
                    </dt>
                    <dd class="flex min-w-0 items-center gap-2">
                        <code class="mk-mono min-w-0 flex-1 truncate rounded-[4px] bg-[var(--mk-bg-soft)] px-2 py-1 text-[13px] text-[var(--mk-ink)]" :title="API_BASE_URL">{{ API_BASE_URL }}</code>
                        <button type="button" class="shrink-0 rounded-[4px] p-1.5 text-[var(--mk-muted)] transition-colors hover:bg-[var(--mk-brand-25)] hover:text-[var(--mk-brand)]"
                            :aria-label="baseCopied ? 'URL copiée' : 'Copier l’URL de base'" @click="copyBase">
                            <component :is="baseCopied ? Check : Copy" :size="15" aria-hidden="true" />
                        </button>
                    </dd>
                </div>
                <div class="flex flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                    <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                        <KeyRound :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />Authentification
                    </dt>
                    <dd class="text-[14px] leading-[1.55] text-[var(--mk-text)]">
                        <DocText text="Échangez votre clé et votre secret contre un token de 15 minutes, puis envoyez-le en `Authorization: Bearer`." />
                    </dd>
                </div>
                <div class="flex flex-col gap-2 rounded-[6px] border border-[var(--mk-border)] bg-white p-4">
                    <dt class="flex items-center gap-2 text-[14px] font-[600] text-[var(--mk-ink)]">
                        <FlaskConical :size="16" class="text-[var(--mk-brand)]" aria-hidden="true" />Environnements
                    </dt>
                    <dd class="text-[14px] leading-[1.55] text-[var(--mk-text)]">
                        <DocText text="`LPSDX-…` : sandbox, paiements simulés. `LPPRD-…` : production, KYC validé requis." />
                    </dd>
                </div>
            </dl>
        </div>
    </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Check, Copy, FlaskConical, Globe, KeyRound } from 'lucide-vue-next'
import DocText from '../marketing/docs/DocText.vue'
import { API_BASE_URL } from '../../data/apiDocs'
import { copyText } from '../../utils/clipboard'

defineProps<{ eyebrow: string, title: string, tone: string }>()

const baseCopied = ref(false)
async function copyBase() {
    baseCopied.value = await copyText(API_BASE_URL)
    setTimeout(() => (baseCopied.value = false), 1800)
}
</script>
