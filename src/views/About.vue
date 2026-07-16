<script setup lang="ts">
import { onMounted } from 'vue';
import NavbarComponent from '../components/base/NavbarComponent.vue';
import FooterComponent from '../components/base/FooterComponent.vue';
import ActionButton from '../components/common/buttons/ActionButton.vue';
import { 
    ShieldCheck, 
    Target, 
    Eye, 
    TrendingUp, 
    Lock, 
    Globe 
} from 'lucide-vue-next';

const values = [
    {
        title: "Accessibilité",
        desc: "Rendre l'investissement international simple et compréhensible pour tous, sans barrière d'entrée complexe.",
        icon: Globe
    },
    {
        title: "Sécurité & Transparence",
        desc: "Protéger vos actifs avec les meilleurs standards de sécurité et garantir une clarté totale sur chaque transaction.",
        icon: Lock
    },
    {
        title: "Éducation Financière",
        desc: "Accompagner chaque utilisateur avec des outils de simulation et des ressources pour investir de manière éclairée.",
        icon: Target
    }
];

const team = [
    {
        name: "AKEBE KOUMOU Isaac",
        role: "CEO & Développeur Full-Stack",
        bio: "Visionnaire et développeur passionné, il pilote la stratégie globale d'AMARA et conçoit l'architecture technique pour démocratiser la finance en Afrique.",
        avatar: "/AKEBE.jpg"
    },
    {
        name: "BATOUMENI Wildnis Shade Rich",
        role: "CTO & Développeur Full-Stack",
        bio: "Expert en développement d'applications robustes et sécurisées, il façonne l'expérience utilisateur et l'infrastructure d'AMARA au quotidien.",
        avatar: "/BATOUMENI.jpg"
    },{
        name:"ITOUA Fel Rigi",
        role:"Co-Founder & Développeur Backend",
        bio:"Co-Fondateur engagé, Rigi apporte son expertise Backend et sa rigueur technique pour concevoir des solutions fiables et innovantes.",
        avatar:"/rigi.jpg"
    }
];

onMounted(() => {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => observer.observe(el));
});
</script>

<template>
    <div class="flex flex-col w-full fixed h-full">
        <NavbarComponent></NavbarComponent>
        <main class="flex flex-col h-full items-center overflow-y-auto px-4 md:px-12 pb-16">
            
            <!-- Hero Section -->
            <section class="py-12 lg:py-20 text-center max-w-4xl mx-auto flex flex-col items-center gap-6 animate-reveal-up">
                <span class="uppercase text-xs text-gold font-bold tracking-widest">Notre Mission</span>
                <h1 class="text-primary text-3xl md:text-5xl font-bold leading-tight">
                    Démocratiser l'accès à la richesse mondiale pour l'Afrique francophone
                </h1>
                <div class="w-20 h-1 bg-gold rounded-full"></div>
                <p class="text-muted text-sm md:text-lg max-w-2xl leading-relaxed">
                    AMARA est née d'un constat simple : l'Afrique francophone regorge de talents et d'épargnants, mais l'accès aux marchés financiers mondiaux reste complexe, coûteux et réservé à une élite. Nous construisons l'infrastructure qui change la donne.
                </p>
            </section>

            <!-- Vision & Story Section -->
            <section class="w-[98%] bg-white rounded-3xl p-8 md:p-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12 reveal">
                <div class="flex flex-col gap-6">
                    <span class="uppercase text-xs text-gold font-bold tracking-widest">Notre Histoire</span>
                    <h2 class="text-primary text-2xl md:text-3xl font-bold">
                        Pourquoi AMARA ?
                    </h2>
                    <p class="text-muted text-sm md:text-base leading-relaxed">
                        Traditionnellement, investir à l'international depuis nos pays nécessite des procédures administratives lourdes, des frais exorbitants et des intermédiaires multiples. 
                    </p>
                    <p class="text-muted text-sm md:text-base leading-relaxed">
                        Avec AMARA, nous éliminons ces frictions. Grâce à une technologie moderne et des partenariats stratégiques avec des dépositaires internationaux de premier plan, nous offrons une plateforme intuitive, sécurisée et conforme, accessible directement depuis votre smartphone.
                    </p>
                </div>
                <div class="bg-surface-alt/30 rounded-2xl p-8 flex flex-col gap-6 border border-surface-alt">
                    <div class="flex items-start gap-4">
                        <div class="p-3 bg-gold/10 rounded-xl text-gold shrink-0">
                            <Eye class="w-6 h-6" />
                        </div>
                        <div>
                            <h3 class="font-bold text-primary text-lg">Notre Vision</h3>
                            <p class="text-xs text-muted mt-1 leading-relaxed">
                                Devenir la plateforme financière de référence en Afrique francophone, connectant de manière transparente l'épargne locale aux opportunités de croissance mondiales.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="p-3 bg-success/10 rounded-xl text-success shrink-0">
                            <TrendingUp class="w-6 h-6" />
                        </div>
                        <div>
                            <h3 class="font-bold text-primary text-lg">Notre Engagement</h3>
                            <p class="text-xs text-muted mt-1 leading-relaxed">
                                Vous fournir non seulement l'accès, mais aussi l'éducation nécessaire pour prendre des décisions financières éclairées et responsables.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Values Section -->
            <section class="w-[98%] flex flex-col gap-10 items-center mb-16 reveal">
                <div class="text-center flex flex-col items-center gap-3">
                    <span class="uppercase text-xs text-gold font-bold tracking-widest">Nos Piliers</span>
                    <h2 class="text-primary text-2xl md:text-3xl font-bold">Les valeurs qui nous guident</h2>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                    <div v-for="(val, i) in values" :key="i" 
                        class="bg-white p-8 rounded-2xl border border-surface-alt flex flex-col gap-4 hover:shadow-lg transition-all duration-300">
                        <div class="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-gold">
                            <component :is="val.icon" class="w-6 h-6" />
                        </div>
                        <h3 class="font-bold text-primary text-lg">{{ val.title }}</h3>
                        <p class="text-xs text-muted leading-relaxed">{{ val.desc }}</p>
                    </div>
                </div>
            </section>

            <!-- Team Section -->
            <section class="w-[98%] flex flex-col gap-10 items-center mb-16 reveal">
                <div class="text-center flex flex-col items-center gap-3">
                    <span class="uppercase text-xs text-gold font-bold tracking-widest">L'Équipe</span>
                    <h2 class="text-primary text-2xl md:text-3xl font-bold">Les visages derrière AMARA</h2>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
                    <div v-for="(member, i) in team" :key="i" 
                        class="bg-white p-6 rounded-2xl border border-surface-alt flex flex-col sm:flex-row gap-6 items-center sm:items-start text-center sm:text-left hover:shadow-lg transition-all duration-300">
                        <img :src="member.avatar" :alt="member.name" class="w-24 h-24 rounded-full object-cover border-2 border-gold/20 shrink-0 shadow-md" />
                        <div class="flex flex-col gap-2">
                            <h3 class="font-bold text-primary text-lg">{{ member.name }}</h3>
                            <span class="text-xs text-gold font-semibold uppercase tracking-wider">{{ member.role }}</span>
                            <p class="text-xs text-muted leading-relaxed mt-1">{{ member.bio }}</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Security & Compliance Banner -->
            <section class="w-[98%] bg-gradient-primary rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 mb-12 reveal">
                <div class="flex items-center gap-5 text-left">
                    <div class="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-gold shrink-0">
                        <ShieldCheck class="w-8 h-8" />
                    </div>
                    <div class="flex flex-col gap-1">
                        <h3 class="text-white font-bold text-lg md:text-xl">Sécurité de niveau institutionnel</h3>
                        <p class="text-xs text-light-secondary max-w-xl leading-relaxed">
                            Vos fonds et vos titres sont conservés auprès de dépositaires agréés et régulés au niveau international. Vos données sont chiffrées de bout en bout.
                        </p>
                    </div>
                </div>
                <ActionButton label="Découvrir notre sécurité" :secondary="true" class="shrink-0 px-6 py-3 text-sm"></ActionButton>
            </section>

            <!-- Footer -->
            <FooterComponent class="w-full"></FooterComponent>
        </main>
    </div>
</template>