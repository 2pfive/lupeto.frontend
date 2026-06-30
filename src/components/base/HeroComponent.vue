<script setup lang="ts">
import ActionButton from '../common/buttons/ActionButton.vue';

</script>

<template>
    <section class="py-4 flex justify-between w-full">
        <div class="w-1/3 pt-5 flex flex-col gap-5">
            <h1 class="text-primary text-3xl font-bold">Accédez aux marchés financiers internationaux depuis l'Afrique</h1>
            <div class="p-0 w-20 h-1 bg-gold"></div>
            <span class="text-main tex-sm">Une expérience simple et progéssive
                pour découvrir les marchés financiers et explorer 
                l'investissement international
            </span>
            <div class="flex items-center gap-3">
                <ActionButton label="Ouvrir un compte gratuitement" :secondary="true"></ActionButton>
            </div>
        </div>
        <div class="w-1/2 self-end flex justify-end">
            <img src="/public/hero_2.png" class="" alt="">
        </div>
    </section>
</template>