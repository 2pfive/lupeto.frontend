<template>
    <footer class="w-full flex text-light-secondary flex-col px-6 md:px-10 py-8 mt-12 bg-primary rounded-xl gap-8">
        <div class="flex flex-col lg:flex-row w-full gap-10 lg:gap-20 justify-between border-[#857f7765] border-b pb-8">
            <!-- Brand Info -->
            <div class="flex flex-col items-center lg:items-start gap-2 text-center lg:text-left">
                <span class="text-2xl font-bold tracking-wider text-white">AMARA</span>
                <span class="text-xs text-light-secondary/80">Investir. Apprendre. Construire</span>
            </div>

            <!-- Links Grid -->
            <div class="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-8 text-center sm:text-left">
                <div class="flex flex-col gap-2 text-xs">
                    <span class="font-semibold text-sm text-white mb-1">Produits</span>
                    <a href="#" class="hover:text-gold transition-colors">ETFs</a>
                    <a href="#" class="hover:text-gold transition-colors">Actions</a>
                    <a href="#" class="hover:text-gold transition-colors">Obligations</a>
                </div>
                <div class="flex flex-col gap-2 text-xs">
                    <span class="font-semibold text-sm text-white mb-1">Ressources</span>
                    <a href="#" class="hover:text-gold transition-colors">Guides</a>
                    <a href="#" class="hover:text-gold transition-colors">Blogues</a>
                    <a href="#" class="hover:text-gold transition-colors">FAQ</a>
                </div>
                <div class="flex flex-col gap-2 text-xs col-span-2 sm:col-span-1">
                    <span class="font-semibold text-sm text-white mb-1">À Propos</span>
                    <a href="#" class="hover:text-gold transition-colors">Notre mission</a>
                    <a href="#" class="hover:text-gold transition-colors">Équipe</a>
                    <a href="#" class="hover:text-gold transition-colors">Carrières</a>
                </div>
            </div>

            <!-- Contact & Socials -->
            <div class="border-t lg:border-t-0 lg:border-l border-[#857f7765] pt-6 lg:pt-0 lg:pl-8 flex flex-col items-center lg:items-start gap-3 text-center lg:text-left">
                <span class="font-semibold text-sm text-white">Suivez-nous</span>
                <a href="mailto:contact@amara-fintech.com" class="text-sm hover:text-gold transition-colors">
                    contact@amara-fintech.com
                </a>
            </div>
        </div>

        <!-- Copyright -->
        <div class="text-center text-[10px] text-light-secondary/60">
            &copy; {{ new Date().getFullYear() }} AMARA. Tous droits réservés.
        </div>
    </footer>
</template>