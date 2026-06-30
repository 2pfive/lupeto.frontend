<template>
    <nav class="w-full p-4 px-7 flex justify-between items-center bg-background gap-20 sticky z-40">
        <span class="text-3xl text-primary font-bold flex items-center justify-center">
             <!-- <img src="/public/logos/logo 2.svg"  alt="" class="object-contain w-full">  -->
            AMARA
        </span>
        <div class="w-full flex justify-between">
            <ul class="flex gap-1 w-full justify-evenly items-center text-sm text-primary font-semibold">
                <li v-for="(items, i) in menu_items" :key="i"
                    class="pb-2  hover:border-b-2 hover:border-[#D7A547] cursor-pointer"
                    :class="{ 'border-b-2 border-[#D7A547]': items.active }">
                    {{ items.label }}
                </li>
            </ul>
        </div>
        <!-- CTA -->
        <div class="flex justify-end items-center gap-5 w-1/2">
            <div class="flex items-center gap-2 text-primary">
                <Globe class="w-5 h-5"></Globe>
                <select name="" id="" class="text-xs font-bold">
                    <option  value="">FR</option>
                    <option value="">ENG</option>
                </select>
            </div>
            <div class="flex items-center gap-3">
                <ActionButton label="Se connecter"></ActionButton>
                <ActionButton label="Créer un compte" :secondary="true"></ActionButton>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import ActionButton from '../common/buttons/ActionButton.vue';
import { Globe, Globe2 } from 'lucide-vue-next';

const menu_items: { label: string, active: boolean }[] = [
    {
        label: "Accueil",
        active: true
    },
    {
        label: "Marchés",
        active: false
    },
    {
        label: "Produits",
        active: false
    },
    {
        label: "Ressources",
        active: false
    }
    ,
    {
        label: "À propos",
        active: false
    }
]
</script>