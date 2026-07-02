<script setup lang="ts">
import ActionButton from '../common/buttons/ActionButton.vue';
</script>

<template>
    <section class="py-8 lg:py-12 flex flex-col lg:flex-row justify-between items-center w-full gap-8 lg:gap-12">
        <!-- Text Content -->
        <div class="w-full lg:w-1/2 flex flex-col gap-5 text-center lg:text-left items-center lg:items-start">
            <h1 class="text-primary text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
                Accédez aux marchés financiers internationaux depuis l'Afrique
            </h1>
            <div class="w-20 h-1 bg-gold rounded-full"></div>
            <p class="text-main text-sm md:text-base max-w-xl leading-relaxed">
                Une expérience simple et progressive pour découvrir les marchés financiers et explorer l'investissement international.
            </p>
            <div class="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mt-2">
                <ActionButton label="Ouvrir un compte gratuitement" :secondary="true" class="w-full sm:w-auto px-6 py-3 text-sm"></ActionButton>
            </div>
        </div>

        <!-- Hero Image -->
        <div class="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <div class="relative max-w-md lg:max-w-full w-full">
                <img src="/img_hero.png" class="w-full h-auto object-contain max-h-[350px] md:max-h-[450px]" alt="Amara Platform Preview">
            </div>
        </div>
    </section>
</template>