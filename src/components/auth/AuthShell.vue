<template>
    <div class="flex w-full justify-center py-5 h-screen overflow-hidden">
        <div class="flex w-4/5 bg-white rounded-sm shadow-sm">
            <!-- Panneau de marque -->
            <div class="hidden lg:flex relative w-[45%] shrink-0 overflow-hidden rounded-l-sm">
                <img :src="loginIllustration" class="absolute inset-0 w-full h-full object-cover object-bottom"
                    alt="LupétoPay" />
                <div class="absolute inset-0 pointer-events-none"
                    :style="{ background: 'linear-gradient(to bottom, var(--color-primary-900) 0%, var(--color-primary-900) 35%, transparent 92%)' }">
                </div>

                <div class="relative z-10 flex flex-col h-full px-10 pt-10 pb-8 text-white">
                    <div class="flex flex-col gap-1.5">
                        <RouterLink :to="{ name: 'home' }" aria-label="LupétoPay, accueil"
                            class="w-fit shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60">
                            <MkLogo :size="26" dark violet />
                        </RouterLink>
                        <span class="text-[10px] text-white/60 font-medium">Payments at scale</span>
                    </div>

                    <h1 class="text-2xl font-extrabold leading-snug mt-10 max-w-sm">
                        La plateforme de paiement des
                        <span class="text-[var(--color-primary-400)]">entreprises africaines</span>
                    </h1>
                    <p class="text-sm text-white/70 font-medium mt-3 leading-relaxed max-w-sm">
                        Une infrastructure de paiement moderne, sécurisée et conçue pour la croissance.
                    </p>

                    <div class="flex flex-col gap-4 mt-8">
                        <div v-for="feature in features" :key="feature.title" class="flex items-start gap-3">
                            <div class="w-9 h-9 rounded-sm bg-white/10 flex items-center justify-center shrink-0">
                                <LucidIcon :name="feature.icon as any" :size="16"
                                    class="text-[var(--color-primary-400)]" />
                            </div>
                            <div class="flex flex-col gap-0.5">
                                <span class="text-xs font-bold text-white">{{ feature.title }}</span>
                                <span class="text-[11px] text-white/60 font-medium">{{ feature.desc }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panneau formulaire -->
            <div class="flex-1 overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between p-6 shrink-0">
                    <!-- Le panneau de marque est masqué sur petit écran : le logo passe au-dessus du formulaire -->
                    <RouterLink :to="{ name: 'home' }" aria-label="LupétoPay, accueil"
                        class="text-main lg:hidden w-fit shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                        <MkLogo :size="26" />
                    </RouterLink>
                    <button type="button"
                        class="ml-auto flex items-center gap-2 text-xs font-semibold text-muted border border-default rounded-xs px-3 py-2 hover:text-main cursor-pointer">
                        <LucidIcon name="Globe" :size="14" />
                        Français
                        <LucidIcon name="ChevronDown" :size="14" />
                    </button>
                </div>

                <div class="flex-1 flex flex-col items-center justify-center px-6 pb-10 overflow-y-auto">
                    <slot />
                </div>

                <div class="py-5 text-center shrink-0">
                    <span class="text-[11px] text-light font-medium">© {{ currentYear }} LupétoPay. Tous droits
                        réservés.</span>
                </div>
            </div>
        </div>



    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../common/icon/LucidIcon.vue';
import MkLogo from '../marketing/ui/MkLogo.vue';
import loginIllustration from '../../assets/login.png';

const features = [
    { icon: 'ShieldCheck', title: 'Sécurisé', desc: 'Sécurité de niveau bancaire et conformité PCI DSS.' },
    { icon: 'Zap', title: 'Rapide', desc: 'Transactions en temps réel, 24/7.' },
    { icon: 'TrendingUp', title: 'Évolutif', desc: 'Conçu pour accompagner votre croissance.' },
    { icon: 'Headphones', title: 'Support dédié', desc: 'Une équipe à votre écoute.' },
];

const currentYear = new Date().getFullYear();
</script>
