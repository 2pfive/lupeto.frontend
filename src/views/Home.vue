<script setup lang="ts">
import HeroComponent from '../components/base/HeroComponent.vue';
import NavbarComponent from '../components/base/NavbarComponent.vue';
import {
    UserRoundPlus,
    GraduationCap,
    ChartNoAxesCombined,
} from "lucide-vue-next";
import ActionButton from '../components/common/buttons/ActionButton.vue';
import FooterComponent from '../components/base/FooterComponent.vue';
import { markets } from '../utils/data.ts';
import SparkLineChart from '../components/common/charts/SparkLineChart.vue';

const charts = [
    12.2,
    12.8,
    12.6,
    13.1,
    13.8,
    13.6,
    14.2,
    14.5,
    14.1,
    14.8,
    15.6,
    15.4,
    15.9,
    16.5,
    17.2,
    17.8,
    17.5,
    18.3,
    19.1,
    19.6
]


const summaries = [
    {
        titre: "Simulation d'investissement",
        desc: "Apprenez, testez et comprenez sans risque avant d'investir",
        cta: "Essayer la simulation",
        img: "/public/icons/charte-de-croissance.png"
    },
    {
        titre: "Produits financiers internationaux",
        desc: "Accédez à des ETF, indices et actifs mondiaux en toute simplicité.",
        cta: "Découvrir les produits",
        img: "/public/icons/globe.png"
    },
    {
        titre: "Suivi de performance",
        desc: "Suivez vos performances et analysez vos investissements.",
        cta: "Voir mon portefeuille",
        img: "/public/icons/charte-graphique (1).png"
    },
    {
        titre: "Expérience pensée pour l'Afrique",
        desc: "Une plateforme adaptée à notre réalité, à nos besoins et à nos langues.",
        cta: "En savoir plus",
        img: "/public/icons/africa.png"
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
        <main class="flex flex-col h-full items-center overflow-y-auto px-12">
            <HeroComponent></HeroComponent>
            <div class="w-[95%] h-full bg-surface-alt p-2 py-5 flex mt-4 rounded-lg mb-4">
                <div v-for="(card, i) in summaries" class="p-2 px-4 w-1/4 flex flex-col gap-3 items-center"
                    :class="{ 'border-r-2 border-default': i + 1 < 4 }">
                    <div class="p-4 w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                        <img class="w-12 h-12" :src="card.img" alt="">
                    </div>
                    <span class="text-center text-primary font-bold">{{ card.titre }}</span>
                    <span class="text-center text-sm text-main font-semibold">{{ card.desc }}</span>
                    <a href="" class="text-xs font-bold text-primary flex items-center w-full justify-center gap-2">
                        {{ card.cta }}
                        <ArrowRight class="w-4 h-4 text-gold"></ArrowRight>
                    </a>
                </div>
            </div>

            <div class="w-[98%] flex items-center bg-gradient-primary rounded-lg px-12 py-5 mb-4">
                <div class="flex flex-col gap-4 w-1/4">
                    <span class="uppercase text-gold font-semibold text-sm">Marchés en direct</span>
                    <h3 class="text-[#F9F6EF] font-semibold text-lg">Restez informez des marchés mondieaux</h3>
                    <span class="text-sm text-light-secondary ">Suivez les principaux indices, matières premières et
                        devises en temps réel</span>
                    <div>
                        <ActionButton label="voir tous les marchés" :secondary="true" class="w-2/3"></ActionButton>
                    </div>
                </div>

                <!-- charts -->
                <div class="flex-1 h-full pl-5 flex flex-col items-center  gap-2 justify-center">
                    <div class="flex w-full h-full items-center gap-3 justify-center">
                        <div class="p-4 h-full bg-secondary w-1/4 rounded-lg" v-for="(market, index) in markets">
                            <SparklineChart :data="market.chart" />
                        </div>
                    </div>
                    <div class="flex w-full justify-end gap-3">
                        <div class="w-6 h-6 rounded-full bg-secondary" v-for="value in 2"></div>
                    </div>
                </div>
            </div>

            <!-- Comment ça marche  -->

            <div class="w-[98%] flex flex-col gap-2 items-center bg-surface-alt rounded-lg px-22 py-2 pb-8 mb-4">

                <span class="uppercase text-xs text-gold font-medium">
                    Comment ça marche
                </span>

                <h3 class="text-primary font-semibold text-xl">
                    Commencez en 3 étapes simples
                </h3>

                <div class="flex items-start justify-between w-full pt-4">

                    <template v-for="(step, index) in steps" :key="index">

                        <!-- Etape -->
                        <div class="flex items-start gap-2 flex-1">

                            <!-- Cercle -->
                            <div class="relative shrink-0">

                                <div class="w-20 h-20 rounded-full border border-gold flex items-center justify-center">

                                    <component :is="step.icon" class="w-8 h-8 text-gold" :stroke-width="1.25" />

                                </div>

                                <div
                                    class="absolute -top-3 -right-2 w-6 h-6 rounded-full bg-gold text-primary text-xs font-semibold flex items-center justify-center">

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

                        <div v-if="index < 2" class="flex items-center justify-center px-1 pt-8 shrink-0">
                            <svg width="50" height="8" viewBox="0 0 50 8" fill="none">
                                <line x1="0" y1="4" x2="42" y2="4" stroke="#D7A547" stroke-width="1.2"
                                    stroke-dasharray="3 3" />

                                <path d="M42 1L48 4L42 7" stroke="#D7A547" stroke-width="1.2" fill="none" />
                            </svg>
                        </div>

                    </template>

                </div>

            </div>

            <!-- vision -->
            <div class="relative  w-[98%] flex items-center gap-6 bg-primary rounded-lg px-16 py-8 mb-8">

                <div class="w-24 h-24 rounded-full border-2 border-gold flex items-center justify-center shrink-0">
                    <img src="/icons/africa.png" alt="" class="w-20 h-20">
                </div>

                <div class="flex flex-col justify-start w-1/3 z-10">
                    <span class="uppercase text-sm text-gold font-medium">
                        Notre vision
                    </span>

                    <span class="text-light text-sm">
                        Construire la prochaine infrastructure financière
                        d'accès aux marchés internationaux
                        pour l'Afrique francophone.
                    </span>
                </div>

                <!-- Image décorative -->
                <img src="/green map africa.png" alt=""
                    class="absolute right-8 top-1/2 -translate-y-1/2 w-56 opacity-60 select-none pointer-events-none" />

            </div>

            <div class="w-[98%] flex gap-5">
                <div class="w-1/3 text-primary bg-gold p-4 gap-2 flex flex-col items-center justify-center rounded-lg">
                    <h1 class="text-xl  font-bold">Testez le MVP ou
                        <br> rejoignez la waitlist !
                    </h1>
                    <span class="text-xs font-semibold">Participez à l'avenir de la finance en Afrique.</span>
                    <ActionButton label="Rejoindre la waitlist"></ActionButton>
                </div>
                <div class="h-full w-[0.20rem] bg-surface-alt"></div>
                <div class="flex px-5 gap-5 items-center">
                    <div class="w-30 h-30 shrink-0">
                        <img src="/qr/qr code.jpeg" alt="" class="w-full rounded-md border border-default">
                    </div>

                    <img src="/icons/fleche-courbe.png" class="w-10 h-10 relative top-5 shrink-0" alt="">

                    <span class="max-w-45 leading-6 text-sm text-main font-semibold">
                        Scannez pour tester le MVP ou rejoindre la waitlist
                    </span>
                </div>
            </div>
            <FooterComponent></FooterComponent>
        </main>

    </div>
</template>