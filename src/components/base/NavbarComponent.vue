<template>
    <nav class="w-full p-4 px-6 md:px-12 flex justify-between items-center bg-background sticky top-0 z-50 border-b border-default/20">
        <!-- Logo -->
        <span class="text-2xl md:text-3xl text-primary font-bold tracking-wider cursor-pointer">
            AMARA
        </span>

        <!-- Desktop Menu -->
        <div class="hidden lg:flex items-center justify-center flex-1 max-w-2xl mx-8">
            <ul class="flex gap-8 w-full justify-center items-center text-sm text-primary font-semibold">
                <li v-for="(item, i) in menu_items" :key="i"
                    class="pb-1 hover:text-gold border-b-2 border-transparent hover:border-gold cursor-pointer transition-all duration-200"
                    :class="{ 'border-gold text-gold': item.active }">
                    {{ item.label }}
                </li>
            </ul>
        </div>

        <!-- Desktop CTA & Language -->
        <div class="hidden lg:flex justify-end items-center gap-6">
            <div class="flex items-center gap-2 text-primary">
                <Globe class="w-4 h-4 text-gold"></Globe>
                <select class="text-xs font-bold bg-transparent border-none outline-none cursor-pointer">
                    <option value="FR">FR</option>
                    <option value="EN">ENG</option>
                </select>
            </div>
            <div class="flex items-center gap-3">
                <ActionButton label="Se connecter"></ActionButton>
                <ActionButton label="Créer un compte" :secondary="true"></ActionButton>
            </div>
        </div>

        <!-- Mobile Menu Button -->
        <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="lg:hidden p-2 text-primary hover:text-gold transition-colors focus:outline-none">
            <Menu v-if="!isMobileMenuOpen" class="w-6 h-6" />
            <X v-else class="w-6 h-6" />
        </button>

        <!-- Mobile Dropdown Menu -->
        <div v-if="isMobileMenuOpen" class="absolute top-full left-0 w-full bg-background border-b border-default/30 shadow-lg lg:hidden flex flex-col p-6 gap-6 animate-in fade-in slide-in-from-top-5 duration-200">
            <ul class="flex flex-col gap-4 text-base text-primary font-semibold">
                <li v-for="(item, i) in menu_items" :key="i"
                    @click="isMobileMenuOpen = false"
                    class="py-2 border-b border-default/10 hover:text-gold cursor-pointer transition-colors"
                    :class="{ 'text-gold font-bold': item.active }">
                    {{ item.label }}
                </li>
            </ul>

            <div class="flex flex-col gap-4 pt-4 border-t border-default/20">
                <div class="flex items-center gap-2 text-primary py-2">
                    <Globe class="w-5 h-5 text-gold"></Globe>
                    <span class="text-sm font-bold">Langue :</span>
                    <select class="text-sm font-bold bg-transparent border-none outline-none cursor-pointer ml-auto">
                        <option value="FR">Français (FR)</option>
                        <option value="EN">English (ENG)</option>
                    </select>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <ActionButton label="Se connecter" class="w-full"></ActionButton>
                    <ActionButton label="Créer un compte" :secondary="true" class="w-full"></ActionButton>
                </div>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ActionButton from '../common/buttons/ActionButton.vue';
import { Globe, Menu, X } from 'lucide-vue-next';

const isMobileMenuOpen = ref(false);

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
    },
    {
        label: "À propos",
        active: false
    }
]
</script>