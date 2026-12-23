<template>
    <div class="mk">
        <a href="#contenu" class="sr-only z-[90] rounded-[4px] bg-[var(--mk-brand)] px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
            Aller au contenu
        </a>
        <div class="mk-guides" aria-hidden="true"></div>
        <SiteHeader />
        <main id="contenu" class="relative">
            <RouterView />
        </main>
        <FinalCta v-if="!route.meta.hideCta" />
        <SiteFooter />
    </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import '../styles/marketing.css'
import SiteHeader from '../components/marketing/nav/SiteHeader.vue'
import SiteFooter from '../components/marketing/nav/SiteFooter.vue'
import FinalCta from '../components/marketing/sections/FinalCta.vue'

const route = useRoute()
</script>
