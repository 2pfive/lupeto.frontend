<template>
    <footer
        class="w-full mt-20  relative overflow-hidden rounded-3xl bg-gradient-to-b from-primary to-primary-light text-light-secondary shadow-2xl border border-white/5">
        <!-- Liseré décoratif doré en haut -->
        <div class="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold/50 to-transparent">
        </div>

        <!-- Contenu Principal -->
        <div class="max-w-7xl mx-auto px-6 pt-16 pb-12 md:px-12">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-12 border-b border-white/10">

                <!-- Colonne Marque & Réseaux (4 cols) -->
                <div class="lg:col-span-4 flex flex-col gap-6 items-center lg:items-start text-center lg:text-left">
                    <div class="flex flex-col gap-3">
                        <span
                            class="text-3xl font-extrabold tracking-wider text-white flex items-center justify-center lg:justify-start gap-2">
                            AMARA
                            <span class="w-2 h-2 rounded-full bg-gold animate-pulse"></span>
                        </span>
                        <p class="text-xs text-light-secondary/70 max-w-sm leading-relaxed">
                            La passerelle financière moderne permettant à l'Afrique francophone d'accéder en toute
                            simplicité aux opportunités d'investissement internationales.
                        </p>
                    </div>

                    <!-- Réseaux Sociaux -->
                    <div class="flex items-center gap-3">
                        <a href="#" @click.prevent="modalStore.open()"
                            class="w-9 h-9 rounded-full bg-white/5 hover:bg-gold hover:text-primary flex items-center justify-center border border-white/10 transition-all duration-300 group"
                            aria-label="LinkedIn">
                            <Linkedin class="w-4 h-4 transition-transform group-hover:scale-110" />
                        </a>
                        <a href="#" @click.prevent="modalStore.open()"
                            class="w-9 h-9 rounded-full bg-white/5 hover:bg-gold hover:text-primary flex items-center justify-center border border-white/10 transition-all duration-300 group"
                            aria-label="Twitter">
                            <Twitter class="w-4 h-4 transition-transform group-hover:scale-110" />
                        </a>
                        <a href="#" @click.prevent="modalStore.open()"
                            class="w-9 h-9 rounded-full bg-white/5 hover:bg-gold hover:text-primary flex items-center justify-center border border-white/10 transition-all duration-300 group"
                            aria-label="Instagram">
                            <Instagram class="w-4 h-4 transition-transform group-hover:scale-110" />
                        </a>
                    </div>
                </div>

                <!-- Colonnes de Liens (5 cols) -->
                <div class="lg:col-span-5 grid grid-cols-3 gap-6 sm:gap-8 w-full">
                    <!-- Produits -->
                    <div class="flex flex-col gap-4">
                        <span
                            class="font-bold text-xs text-white tracking-wider uppercase text-gold-light">Produits</span>
                        <ul class="flex flex-col gap-3 text-xs">
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    ETFs Mondiaux
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Actions
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Rendement
                                </a>
                            </li>
                        </ul>
                    </div>

                    <!-- Ressources -->
                    <div class="flex flex-col gap-4">
                        <span
                            class="font-bold text-xs text-white tracking-wider uppercase text-gold-light">Ressources</span>
                        <ul class="flex flex-col gap-3 text-xs">
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Guides
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Simulation
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    FAQ
                                </a>
                            </li>
                        </ul>
                    </div>

                    <!-- Entreprise -->
                    <div class="flex flex-col gap-4">
                        <span
                            class="font-bold text-xs text-white tracking-wider uppercase text-gold-light">Entreprise</span>
                        <ul class="flex flex-col gap-3 text-xs">
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Mission
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Sécurité
                                </a>
                            </li>
                            <li>
                                <a href="#" @click.prevent="modalStore.open()"
                                    class="hover:text-gold hover:translate-x-1 transition-all duration-200 inline-flex items-center gap-1">
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <!-- Colonne Newsletter / Waitlist (3 cols) -->
                <div class="lg:col-span-3 flex flex-col gap-4 items-center lg:items-start text-center lg:text-left">
                    <span class="font-bold text-xs text-white tracking-wider uppercase text-gold-light">Restez
                        informé</span>
                    <p class="text-xs text-light-secondary/70 leading-relaxed">
                        Inscrivez-vous pour recevoir nos analyses de marché et actualités.
                    </p>
                    <form @submit.prevent="modalStore.open()"
                        class="w-full max-w-xs flex items-center bg-white/5 rounded-xl p-1 border border-white/10 focus-within:border-gold/50 transition-all">
                        <input type="email" placeholder="Votre adresse email"
                            class="w-full bg-transparent text-xs text-white px-3 py-2 outline-none placeholder:text-light-secondary/40"
                            required />
                        <button type="submit"
                            class="bg-gold hover:bg-gold-light text-primary p-2 rounded-lg transition-all duration-200 cursor-pointer"
                            aria-label="S'abonner">
                            <Send class="w-3.5 h-3.5" />
                        </button>
                    </form>
                </div>

            </div>
        </div>

        <!-- Barre de pied de page (Copyright & Sécurité) -->
        <div class="bg-primary-light/60 border-t border-white/5 py-6 px-6 md:px-12">
            <div
                class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-light-secondary/50">
                <div class="flex items-center gap-2">
                    <ShieldCheck class="w-4 h-4 text-success" />
                    <span>Plateforme sécurisée et conforme aux standards internationaux</span>
                </div>
                <div class="flex items-center gap-4">
                    <a href="mailto:contact@amara-fintech.com"
                        class="hover:text-white transition-colors">contact@amara-fintech.com</a>
                    <span>&copy; {{ new Date().getFullYear() }} AMARA.</span>
                </div>
            </div>
        </div>
    </footer>
</template>

<script setup lang="ts">
import { ShieldCheck, Linkedin, Twitter, Instagram, Send } from 'lucide-vue-next';
import { useModalStore } from '../../stores/modal';

const modalStore = useModalStore();
</script>