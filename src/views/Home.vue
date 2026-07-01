<script setup lang="ts">
import HeroComponent from '../components/base/HeroComponent.vue';
import NavbarComponent from '../components/base/NavbarComponent.vue';
import {
    UserRoundPlus,
    GraduationCap,
    ChartNoAxesCombined,
    ArrowRight
} from "lucide-vue-next";
import ActionButton from '../components/common/buttons/ActionButton.vue';
import FooterComponent from '../components/base/FooterComponent.vue';
import { markets } from '../utils/data.ts';
import SparkLineChart from '../components/common/charts/SparkLineChart.vue';

const summaries = [
    {
        titre: "Simulation d'investissement",
        desc: "Apprenez, testez et comprenez sans risque avant d'investir",
        cta: "Essayer la simulation",
        img: "/icons/charte-de-croissance.png"
    },
    {
        titre: "Produits financiers internationaux",
        desc: "Accédez à des ETF, indices et actifs mondiaux en toute simplicité.",
        cta: "Découvrir les produits",
        img: "/icons/globe.png"
    },
    {
        titre: "Suivi de performance",
        desc: "Suivez vos performances et analysez vos investissements.",
        cta: "Voir mon portefeuille",
        img: "/icons/charte-graphique (1).png"
    },
    {
        titre: "Expérience pensée pour l'Afrique",
        desc: "Une plateforme adaptée à notre réalité, à nos besoins et à nos langues.",
        cta: "En savoir plus",
        img: "/icons/africa.png"
    },
]

const steps = [
    {
        titre: "Créez votre compte",
        desc: "Inscription rapide et sécurisée en quelques minutes.",
        icon: UserRoundPlus,
    },
    {
        titre: "Explorez & apprenez",
        desc: "Utilisez notre simulation et nos ressources pour vous familiariser avec les marchés.",
        icon: GraduationCap,
    },
    {
        titre: "Investissez sereinement",
        desc: "Accédez aux marchés internationaux et construisez votre portefeuille.",
        icon: ChartNoAxesCombined,
    },
];
</script>

<template>
    <div class="flex flex-col w-full fixed h-full">
        <NavbarComponent></NavbarComponent>
        <main class="flex flex-col h-full items-center overflow-y-auto px-4 md:px-12 pb-16">
            <!-- Hero Section -->
            <HeroComponent></HeroComponent>

            <!-- Summaries Grid (Cartes avec ombres douces) -->
            <div class="w-[95%] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6 mb-6">
                <div v-for="(card, i) in summaries" :key="i" 
                    class="bg-white p-6 rounded-2xl flex flex-col gap-4 items-center text-center shadow-xs hover:shadow-md transition-all duration-300 border border-surface-alt">
                    <div class="p-4 w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center shrink-0">
                        <img class="w-10 h-10 object-contain" :src="card.img" alt="">
                    </div>
                    <span class="text-primary font-bold text-base">{{ card.titre }}</span>
                    <span class="text-xs text-muted font-medium leading-relaxed">{{ card.desc }}</span>
                    <a href="#" class="text-xs font-bold text-primary flex items-center justify-center gap-2 mt-auto hover:text-gold transition-colors group">
                        {{ card.cta }}
                        <ArrowRight class="w-4 h-4 text-gold group-hover:translate-x-1 transition-transform"></ArrowRight>
                    </a>
                </div>
            </div>

            <!-- Live Markets Section -->
            <div class="w-[98%] flex flex-col lg:flex-row items-center bg-gradient-primary rounded-lg p-6 lg:px-12 lg:py-5 mb-4 gap-6 lg:gap-0">
                <div class="flex flex-col gap-4 w-full lg:w-1/4">
                    <span class="uppercase text-gold font-semibold text-sm">Marchés en direct</span>
                    <h3 class="text-[#F9F6EF] font-semibold text-lg">Restez informé des marchés mondiaux</h3>
                    <span class="text-sm text-light-secondary">
                        Suivez les principaux indices, matières premières et devises en temps réel
                    </span>
                    <div>
                        <ActionButton label="Voir tous les marchés" :secondary="true" class="w-full sm:w-2/3"></ActionButton>
                    </div>
                </div>

                <!-- Charts Grid -->
                <div class="flex-1 w-full lg:pl-5 flex flex-col items-center gap-4 lg:gap-2 justify-center">
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-row w-full items-center gap-3 justify-center">
                        <div class="p-4 bg-secondary w-full lg:w-1/4 rounded-lg flex flex-col justify-between min-h-[120px]" v-for="(market, index) in markets" :key="index">
                            <div class="flex justify-between items-start mb-2">
                                <div>
                                    <span class="text-white font-bold text-xs block">{{ market.name }}</span>
                                    <span class="text-[10px] text-light-secondary">{{ market.symbol }}</span>
                                </div>
                                <div class="text-right">
                                    <span class="text-white font-bold text-xs block">{{ market.value }}</span>
                                    <span class="text-[10px] text-success font-semibold">{{ market.variation }}</span>
                                </div>
                            </div>
                            <div class="h-14 w-full mt-2">
                                <SparkLineChart :data="market.chart" />
                            </div>
                        </div>
                    </div>
                    <div class="hidden lg:flex w-full justify-end gap-3">
                        <div class="w-6 h-6 rounded-full bg-secondary" v-for="value in 2" :key="value"></div>
                    </div>
                </div>
            </div>

            <!-- Comment ça marche -->
            <div class="w-[98%] flex flex-col gap-2 items-center bg-surface-alt rounded-lg p-6 lg:px-22 lg:py-2 lg:pb-8 mb-4">
                <span class="uppercase text-xs text-gold font-medium">
                    Comment ça marche
                </span>
                <h3 class="text-primary font-semibold text-xl text-center">
                    Commencez en 3 étapes simples
                </h3>

                <div class="flex flex-col lg:flex-row items-center lg:items-start justify-between w-full pt-6 gap-6 lg:gap-2">
                    <template v-for="(step, index) in steps" :key="index">
                        <!-- Etape -->
                        <div class="flex flex-col sm:flex-row items-center sm:items-start gap-3 flex-1 text-center sm:text-left max-w-md">
                            <!-- Cercle -->
                            <div class="relative shrink-0">
                                <div class="w-20 h-20 rounded-full border border-gold flex items-center justify-center bg-background">
                                    <component :is="step.icon" class="w-8 h-8 text-gold" :stroke-width="1.25" />
                                </div>
                                <div class="absolute -top-3 -right-2 w-6 h-6 rounded-full bg-gold text-primary text-xs font-semibold flex items-center justify-center">
                                    {{ index + 1 }}
                                </div>
                            </div>

                            <!-- Texte -->
                            <div class="pt-2">
                                <h4 class="font-semibold text-primary">
                                    {{ step.titre }}
                                </h4>
                                <p class="text-xs text-main mt-1 leading-relaxed">
                                    {{ step.desc }}
                                </p>
                            </div>
                        </div>

                        <!-- Flèche de liaison (uniquement sur desktop) -->
                        <div v-if="index < 2" class="hidden lg:flex items-center justify-center px-1 pt-8 shrink-0">
                            <svg width="50" height="8" viewBox="0 0 50 8" fill="none">
                                <line x1="0" y1="4" x2="42" y2="4" stroke="#D7A547" stroke-width="1.2" stroke-dasharray="3 3" />
                                <path d="M42 1L48 4L42 7" stroke="#D7A547" stroke-width="1.2" fill="none" />
                            </svg>
                        </div>
                    </template>
                </div>
            </div>

            <!-- Vision Section (Aérée avec padding vertical augmenté et textes réduits) -->
            <div class="relative w-[98%] flex flex-col md:flex-row items-center gap-8 bg-primary rounded-2xl px-8 py-20 md:px-20 md:py-28 mb-8 overflow-hidden text-center md:text-left shadow-lg">
                <!-- Icône Afrique parfaitement proportionnée -->
                <div class="w-28 h-28 rounded-full border-2 border-gold flex items-center justify-center shrink-0 bg-primary-light shadow-inner z-10">
                    <img src="/icons/africa.png" alt="Africa" class="w-20 h-20 object-contain">
                </div>

                <!-- Textes plus fins et élégants -->
                <div class="flex flex-col justify-start w-full md:w-2/3 z-10 gap-2">
                    <span class="uppercase text-xs text-gold font-bold tracking-widest">
                        Notre vision
                    </span>
                    <h2 class="text-white text-base md:text-xl font-semibold leading-relaxed">
                        Construire la prochaine infrastructure financière d'accès aux marchés internationaux pour l'Afrique francophone.
                    </h2>
                </div>

                <!-- Image décorative de fond -->
                <img src="/green map africa.png" alt=""
                    class="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 w-56 md:w-80 opacity-15 md:opacity-40 select-none pointer-events-none" />
            </div>

            <!-- MVP & Waitlist Section -->
            <div class="w-[98%] flex flex-col lg:flex-row gap-5 mb-8">
                <div class="w-full lg:w-1/3 text-primary bg-gold p-6 gap-2 flex flex-col items-center justify-center rounded-lg text-center">
                    <h1 class="text-xl font-bold leading-tight">
                        Testez le MVP ou<br>rejoignez la waitlist !
                    </h1>
                    <span class="text-xs font-semibold">Participez à l'avenir de la finance en Afrique.</span>
                    <ActionButton label="Rejoindre la waitlist" class="mt-2"></ActionButton>
                </div>
                
                <div class="hidden lg:block w-[0.20rem] bg-surface-alt"></div>
                
                <div class="w-full lg:flex-1 flex flex-col sm:flex-row p-6 gap-5 items-center justify-center bg-surface-alt/20 rounded-lg border border-surface-alt">
                    <div class="w-30 h-30 shrink-0 bg-white p-2 rounded-lg shadow-xs">
                        <img src="/qr/qr code.jpeg" alt="QR Code" class="w-full h-full rounded-md object-contain">
                    </div>

                    <div class="flex items-center gap-4">
                        <img src="/icons/fleche-courbe.png" class="w-10 h-10 hidden sm:block transform -rotate-12" alt="">
                        <span class="max-w-xs leading-6 text-sm text-main font-semibold text-center sm:text-left">
                            Scannez pour tester le MVP ou rejoindre la waitlist
                        </span>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <FooterComponent class="w-full"></FooterComponent>
        </main>
    </div>
</template>