<template>
    <div class="flex w-full justify-center py-5 h-screen overflow-hidden">
        <div class="flex w-4/5 bg-white rounded-sm shadow-sm">
            <!-- Panneau de marque -->
            <div class="hidden lg:flex relative w-[45%] shrink-0 overflow-hidden rounded-l-sm">
                <img :src="loginIllustration" class="absolute inset-0 w-full h-full object-cover object-bottom"
                    alt="LupétoPay" />
                <div class="absolute inset-0 pointer-events-none"
                    :style="{ background: 'linear-gradient(to bottom, var(--color-primary-900) 0%, var(--color-primary-900) 35%, transparent 92%)' }">
                </div>

                <div class="relative z-10 flex flex-col h-full px-10 pt-10 pb-8 text-white">
                    <div class="flex flex-col gap-1.5">
                        <RouterLink :to="{ name: 'home' }" aria-label="LupétoPay, accueil"
                            class="w-fit shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60">
                            <MkLogo :size="26" dark violet />
                        </RouterLink>
                        <span class="text-[10px] text-white/60 font-medium">Payments at scale</span>
                    </div>

                    <h1 class="text-2xl font-extrabold leading-snug mt-10 max-w-sm">
                        La plateforme de paiement des
                        <span class="text-[var(--color-primary-400)]">entreprises africaines</span>
                    </h1>
                    <p class="text-sm text-white/70 font-medium mt-3 leading-relaxed max-w-sm">
                        Une infrastructure de paiement moderne, sécurisée et conçue pour la croissance.
                    </p>

                    <div class="flex flex-col gap-4 mt-8">
                        <div v-for="feature in features" :key="feature.title" class="flex items-start gap-3">
                            <div class="w-9 h-9 rounded-sm bg-white/10 flex items-center justify-center shrink-0">
                                <LucidIcon :name="feature.icon as any" :size="16"
                                    class="text-[var(--color-primary-400)]" />
                            </div>
                            <div class="flex flex-col gap-0.5">
                                <span class="text-xs font-bold text-white">{{ feature.title }}</span>
                                <span class="text-[11px] text-white/60 font-medium">{{ feature.desc }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panneau formulaire -->
            <div class="flex-1 overflow-y-auto flex flex-col">
                <div class="flex items-center justify-between p-6 shrink-0">
                    <!-- Le panneau de marque est masqué sur petit écran : le logo passe au-dessus du formulaire -->
                    <RouterLink :to="{ name: 'home' }" aria-label="LupétoPay, accueil"
                        class="text-main lg:hidden w-fit shrink-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                        <MkLogo :size="26" />
                    </RouterLink>
                    <button type="button"
                        class="ml-auto flex items-center gap-2 text-xs font-semibold text-muted border border-default rounded-xs px-3 py-2 hover:text-main cursor-pointer">
                        <LucidIcon name="Globe" :size="14" />
                        Français
                        <LucidIcon name="ChevronDown" :size="14" />
                    </button>
                </div>

                <div class="flex-1 w-full flex flex-col items-center px-6 pb-10">
                    <div class="w-full max-w-lg flex flex-col gap-6">
                        <button type="button" @click="router.push(isAdditional ? { name: 'dashboard' } : '/login')"
                            class="flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary cursor-pointer w-fit">
                            <LucidIcon name="ArrowLeft" :size="14" />
                            {{ isAdditional ? 'Retour au tableau de bord' : 'Retour à la connexion' }}
                        </button>

                        <div class="flex flex-col gap-1">
                            <h2 class="text-xl font-extrabold text-main">
                                Configuration de l'espace de travail
                            </h2>
                            <p class="text-xs text-light font-medium">
                                Configurez les paramètres de votre Workspace afin de gérer efficacement les
                                services de paiement, les intégrations API et les accès utilisateurs.
                            </p>
                        </div>

                        <form @submit.prevent="handleSubmit" class="flex flex-col gap-4 w-full">
                            <FormField label="Nom du workspace" required>
                                <TextInput icon="Globe" v-model="form.name" placeholder="Ma société" />
                            </FormField>
                            <div class="w-full mt-5 py-5 px-0 border-t border-default flex flex-col gap-4">
                                <h2
                                    class="flex w-full justify-between items-center text-sm font-extrabold text-primary">
                                    Ajouter des collaborateurs
                                    <button type="button" @click="addMember" :disabled="!newMemberEmail.trim()"
                                        class="bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                                        <LucidIcon name="Plus" :size="14" /> Ajouter
                                    </button>
                                </h2>
                                <p class="text-xs text-light font-medium">
                                    Ajoutez des collaborateurs à votre espace de travail et contrôlez leur niveau
                                    d'accès aux différentes fonctionnalités de la plateforme.
                                </p>
                                <div class="flex gap-2 items-center w-full">
                                    <FormField class="flex-1" label="email du membre">
                                        <TextInput icon="Mail" type="email" v-model="newMemberEmail"
                                            placeholder="collaborateur@entreprise.com"
                                            @keydown.enter.prevent="addMember"></TextInput>
                                    </FormField>
                                    <FormField label="role">
                                        <SelectInput :options="roles" v-model="newMemberRole"></SelectInput>
                                    </FormField>
                                </div>
                                <span v-if="memberError" class="text-[11px] text-error font-medium">
                                    {{ memberError }}
                                </span>

                                <div v-if="form.members.length" class="flex flex-col gap-2">
                                    <div v-for="member in form.members" :key="member.email"
                                        class="flex items-center gap-3 w-full bg-[var(--color-surface-hover)] border border-light rounded-xs px-3 py-2">
                                        <span class="flex-1 min-w-0 truncate text-xs font-semibold text-main"
                                            :title="member.email">
                                            {{ member.email }}
                                        </span>
                                        <TagComponent color="primary">{{ roleLabel(member.role) }}</TagComponent>
                                        <button type="button" @click="removeMember(member.email)"
                                            class="shrink-0 p-1 rounded-full text-light hover:text-error hover:bg-error-soft cursor-pointer transition-colors">
                                            <LucidIcon name="X" :size="12" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" :disabled="!canSubmit"
                                class="mt-8 bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                                Créer le worskpace
                                <LucidIcon name="ArrowRight" :size="14" />
                            </button>
                        </form>
                    </div>
                </div>

                <div class="py-5 text-center shrink-0">
                    <span class="text-[11px] text-light font-medium">© {{ currentYear }} LupétoPay. Tous droits
                        réservés.</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import loginIllustration from '../assets/workspace.png';
import LucidIcon from '../components/common/icon/LucidIcon.vue';
import MkLogo from '../components/marketing/ui/MkLogo.vue';
import FormField from '../components/common/forms/FormField.vue';
import TextInput from '../components/common/forms/TextInput.vue';
import SelectInput from '../components/common/forms/SelectInput.vue';
import TagComponent from '../components/common/tags/TagComponent.vue';
import useWorkspaceStore from '../stores/workspace';
import useAuthStore from '../stores/auth';

const router = useRouter();
const route = useRoute();
const workspaceStore = useWorkspaceStore();
const authStore = useAuthStore();

/** Création d'un workspace supplémentaire par un compte qui en a déjà un. */
const isAdditional = computed(() => route.query.new === '1');

const features = [
    { icon: 'ShieldCheck', title: 'Sécurisé', desc: 'Sécurité de niveau bancaire et conformité PCI DSS.' },
    { icon: 'Zap', title: 'Rapide', desc: 'Transactions en temps réel, 24/7.' },
    { icon: 'TrendingUp', title: 'Évolutif', desc: 'Conçu pour accompagner votre croissance.' },
    { icon: 'Headphones', title: 'Support dédié', desc: 'Une équipe à votre écoute.' },
];

const roles = [
    {
        label: 'admin',
        value: 'admin',
    },
    {
        label: 'développeur',
        value: 'developer',
    },
]

interface WorkspaceMember {
    email: string;
    role: string;
}

const form = reactive({
    name: typeof route.query.name === 'string' ? route.query.name : '',
    members: [] as WorkspaceMember[],
});

const newMemberEmail = ref('');
const newMemberRole = ref(roles[0].value);
const memberError = ref('');
const submitting = ref(false);

const currentYear = new Date().getFullYear();

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function roleLabel(value: string) {
    return roles.find(r => r.value === value)?.label ?? value;
}

function addMember() {
    const email = newMemberEmail.value.trim();
    memberError.value = '';

    if (!email) return;
    if (!emailPattern.test(email)) {
        memberError.value = 'Adresse email invalide';
        return;
    }
    if (form.members.some(m => m.email.toLowerCase() === email.toLowerCase())) {
        memberError.value = 'Ce collaborateur a déjà été ajouté';
        return;
    }

    form.members.push({ email, role: newMemberRole.value });
    newMemberEmail.value = '';
}

function removeMember(email: string) {
    form.members = form.members.filter(m => m.email !== email);
}

const canSubmit = computed(() => !!form.name.trim());

async function handleSubmit() {
    if (!canSubmit.value) return;
    submitting.value = true;
    memberError.value = '';

    try {
        const created: any = await workspaceStore.createWorkspace({
            name: form.name.trim(),
            members: form.members,
        });
        if (created?.session) {
            // le nouveau workspace devient l'espace actif : droits renouvelés, puis rechargement complet
            authStore.applySession(created.session);
            window.location.assign('/dashboard');
            return;
        }
        await router.push({ name: 'dashboard' });
    } catch (error: any) {
        memberError.value = error?.message || 'Impossible de créer le workspace';
    } finally {
        submitting.value = false;
    }
}
</script>
