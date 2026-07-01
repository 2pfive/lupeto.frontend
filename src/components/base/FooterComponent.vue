<template>
    <footer class="w-full mt-16 border-t border-gold/20 bg-primary text-light-secondary rounded-2xl overflow-hidden shadow-xl">
        <!-- Main Footer Content -->
        <div class="max-w-7xl mx-auto px-6 py-12 md:px-12 lg:py-16">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
                
                <!-- Brand Column -->
                <div class="lg:col-span-2 flex flex-col gap-4 items-center md:items-start text-center md:text-left">
                    <span class="text-3xl font-bold tracking-wider text-white flex items-center gap-2">
                        AMARA
                        <span class="w-2 h-2 rounded-full bg-gold"></span>
                    </span>
                    <p class="text-xs text-light-secondary/70 max-w-sm leading-relaxed">
                        La passerelle financière moderne permettant à l'Afrique francophone d'accéder en toute simplicité aux opportunités d'investissement internationales.
                    </p>
                    <div class="flex items-center gap-3 mt-2">
                        <a href="mailto:contact@amara-fintech.com" class="flex items-center gap-2 text-xs bg-primary-light hover:bg-secondary/30 text-white px-4 py-2 rounded-full border border-white/5 transition-all duration-300 group">
                            <Mail class="w-3.5 h-3.5 text-gold" />
                            <span>contact@amara-fintech.com</span>
                            <ArrowUpRight class="w-3 h-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </a>
                    </div>
                </div>

                <!-- Links Column 1 -->
                <div class="flex flex-col gap-4 items-center md:items-start text-center md:text-left">
                    <span class="font-bold text-sm text-white tracking-wide uppercase text-gold-light">Produits</span>
                    <ul class="flex flex-col gap-2.5 text-xs">
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">ETFs Mondiaux</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Actions Internationales</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Comptes Rendement</a></li>
                    </ul>
                </div>

                <!-- Links Column 2 -->
                <div class="flex flex-col gap-4 items-center md:items-start text-center md:text-left">
                    <span class="font-bold text-sm text-white tracking-wide uppercase text-gold-light">Ressources</span>
                    <ul class="flex flex-col gap-2.5 text-xs">
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Guides d'investissement</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Simulateur de Portefeuille</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Centre d'aide & FAQ</a></li>
                    </ul>
                </div>

                <!-- Links Column 3 -->
                <div class="flex flex-col gap-4 items-center md:items-start text-center md:text-left">
                    <span class="font-bold text-sm text-white tracking-wide uppercase text-gold-light">Entreprise</span>
                    <ul class="flex flex-col gap-2.5 text-xs">
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Notre Mission</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Sécurité des fonds</a></li>
                        <li><a href="#" class="hover:text-gold transition-colors duration-200 flex items-center gap-1 justify-center md:justify-start">Mentions Légales</a></li>
                    </ul>
                </div>

            </div>
        </div>

        <!-- Bottom Bar -->
        <div class="bg-primary-light/40 border-t border-white/5 py-6 px-6 md:px-12">
            <div class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-light-secondary/50">
                <div class="flex items-center gap-2">
                    <ShieldCheck class="w-4 h-4 text-success" />
                    <span>Plateforme sécurisée et conforme aux standards internationaux</span>
                </div>
                <div>
                    &copy; {{ new Date().getFullYear() }} AMARA. Tous droits réservés.
                </div>
            </div>
        </div>
    </footer>
</template>

<script setup lang="ts">
import { Mail, ArrowUpRight, ShieldCheck } from 'lucide-vue-next';
</script>