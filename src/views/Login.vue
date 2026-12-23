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
                    <div class="flex items-center gap-2.5">
                        <!-- <img src="/icons/lupeto.PNG" class="w-30 h-30" alt="" /> -->
                        <div class="flex flex-col leading-tight">
                            <span class="font-extrabold text-base">LupétoPay</span>
                            <span class="text-[10px] text-white/60 font-medium">Payments at scale</span>
                        </div>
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
                <div class="flex justify-end p-6 shrink-0">
                    <button type="button"
                        class="flex items-center gap-2 text-xs font-semibold text-muted border border-default rounded-xs px-3 py-2 hover:text-main cursor-pointer">
                        <LucidIcon name="Globe" :size="14" />
                        Français
                        <LucidIcon name="ChevronDown" :size="14" />
                    </button>
                </div>

                <div class="flex-1 flex flex-col items-center justify-center px-6 pb-10 overflow-y-auto">
                    <Transition name="form-switch" mode="out-in">
                        <div :key="view" class="w-full max-w-lg 2xl:max-w-xl flex flex-col gap-6">
                            <!-- Étape 2FA : remplace entièrement le panneau de connexion -->
                            <template v-if="view === 'otp'">
                                <button type="button" @click="backToLogin"
                                    class="flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary cursor-pointer w-fit">
                                    <LucidIcon name="ArrowLeft" :size="14" />
                                    Retour à la connexion
                                </button>

                                <div class="flex flex-col gap-1">
                                    <h2 class="text-xl font-extrabold text-main">Vérification en deux étapes</h2>
                                    <p class="text-xs text-light font-medium">
                                        Pour sécuriser votre compte <span class="text-main font-semibold">{{ form.email }}</span>,
                                        confirmez votre identité.
                                    </p>
                                </div>

                                <form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
                                    <FormField label="Code de vérification" required
                                        helper="Saisissez le code à 6 chiffres de votre application d'authentification, ou un code de secours.">
                                        <TextInput v-model="form.otp" icon="ShieldCheck" placeholder="000000" />
                                    </FormField>

                                    <p v-if="formError" class="text-xs font-medium text-error -mt-1.5">{{ formError }}</p>

                                    <button type="submit" :disabled="formLoading"
                                        class="bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                                        Vérifier
                                        <LucidIcon name="ArrowRight" :size="14" />
                                    </button>
                                </form>
                            </template>

                            <template v-else>
                            <button v-if="mode === 'register'" type="button" @click="switchMode('login')"
                                class="flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary cursor-pointer w-fit">
                                <LucidIcon name="ArrowLeft" :size="14" />
                                Retour à la connexion
                            </button>

                            <div class="flex flex-col gap-1">
                                <h2 class="text-xl font-extrabold text-main">
                                    {{ mode === 'login' ? 'Connexion à votre compte !' : 'Créer un compte' }}
                                </h2>
                                <p class="text-xs text-light font-medium">
                                    {{ mode === 'login' ? 'Bienvenue de retour ! Veuillez vous connecter pour continuer.' :
                                    'Commencez votre aventure avec LupétoPay.' }}
                                </p>
                            </div>

                            <form @submit.prevent="handleSubmit" class="flex flex-col gap-4">
                                <div v-if="mode === 'register'" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <FormField label="Prénom" required>
                                        <TextInput v-model="form.prenom" icon="User"
                                            placeholder="Entrez votre prénom" />
                                    </FormField>
                                    <FormField label="Nom" required>
                                        <TextInput v-model="form.nom" icon="User" placeholder="Entrez votre nom" />
                                    </FormField>
                                </div>

                                <FormField label="Adresse e-mail" required>
                                    <TextInput v-model="form.email" type="email" icon="Mail"
                                        placeholder="Entrez votre adresse e-mail" />
                                </FormField>

                                <FormField v-if="mode === 'register'" label="Entreprise" required>
                                    <TextInput v-model="form.entreprise" icon="Store"
                                        placeholder="Nom de votre entreprise" />
                                </FormField>

                                <FormField v-if="mode === 'register'" label="Téléphone" required>
                                    <TextInput v-model="form.telephone" type="tel" icon="Smartphone"
                                        placeholder="+242 06 000 00 00" />
                                </FormField>

                                <div class="grid grid-cols-1 gap-4"
                                    :class="mode === 'register' ? 'sm:grid-cols-2' : ''">
                                    <FormField label="Mot de passe" required>
                                        <div class="relative">
                                            <TextInput v-model="form.password"
                                                :type="showPassword ? 'text' : 'password'" icon="LockKeyhole"
                                                :placeholder="mode === 'login' ? 'Entrez votre mot de passe' : 'Créez un mot de passe'" />
                                            <button type="button" @click="showPassword = !showPassword"
                                                class="absolute right-3 top-1/2 -translate-y-1/2 text-light hover:text-main cursor-pointer">
                                                <LucidIcon :name="showPassword ? 'EyeOff' : 'Eye'" :size="14" />
                                            </button>
                                        </div>
                                    </FormField>
                                    <FormField v-if="mode === 'register'" label="Confirmer le mot de passe" required>
                                        <div class="relative">
                                            <TextInput v-model="form.confirmPassword"
                                                :type="showConfirmPassword ? 'text' : 'password'" icon="LockKeyhole"
                                                placeholder="Confirmez le mot de passe" />
                                            <button type="button" @click="showConfirmPassword = !showConfirmPassword"
                                                class="absolute right-3 top-1/2 -translate-y-1/2 text-light hover:text-main cursor-pointer">
                                                <LucidIcon :name="showConfirmPassword ? 'EyeOff' : 'Eye'" :size="14" />
                                            </button>
                                        </div>
                                    </FormField>
                                </div>

                                <div v-if="mode === 'register' && passwordStrength"
                                    class="flex flex-col gap-1.5 -mt-1.5">
                                    <div class="flex items-center gap-1.5 text-[11px] font-semibold">
                                        <span class="text-light">Force du mot de passe :</span>
                                        <span :class="passwordStrength.textClass">{{ passwordStrength.label }}</span>
                                    </div>
                                    <div class="grid grid-cols-5 gap-1">
                                        <span v-for="i in 5" :key="i" class="h-1 rounded-full"
                                            :class="i <= passwordStrength.level ? passwordStrength.barClass : 'bg-[var(--color-border)]'"></span>
                                    </div>
                                </div>

                                <label v-if="mode === 'register'"
                                    class="flex items-start gap-2 select-none cursor-pointer">
                                    <span
                                        class="relative w-4 h-4 shrink-0 rounded-[4px] border flex items-center justify-center transition-colors mt-0.5"
                                        :class="form.acceptTerms ? 'bg-primary border-primary' : 'bg-white border-default'">
                                        <input type="checkbox" :checked="form.acceptTerms"
                                            @change="form.acceptTerms = ($event.target as HTMLInputElement).checked"
                                            class="absolute inset-0 w-full h-full opacity-0 m-0 cursor-pointer" />
                                        <LucidIcon v-if="form.acceptTerms" name="Check" :size="11"
                                            class="text-white pointer-events-none" />
                                    </span>
                                    <span class="text-xs font-medium text-main leading-relaxed">
                                        J'accepte les
                                        <a href="#" @click.prevent
                                            class="text-primary font-semibold hover:underline">Conditions
                                            d'utilisation</a>
                                        et la
                                        <a href="#" @click.prevent
                                            class="text-primary font-semibold hover:underline">Politique
                                            de confidentialité</a>
                                    </span>
                                </label>

                                <div v-else class="flex justify-end -mt-2">
                                    <a href="#" @click.prevent
                                        class="text-xs font-semibold text-primary hover:underline">Mot de
                                        passe oublié ?</a>
                                </div>

                                <p v-if="formError" class="text-xs font-medium text-error -mt-1.5">{{ formError }}</p>

                                <button type="submit" :disabled="formLoading"
                                    class="bg-gradient-brand flex items-center justify-center gap-2 text-white text-xs font-bold cursor-pointer py-3 px-4 rounded-xs transition-all duration-200 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                                    {{ mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}
                                    <LucidIcon name="ArrowRight" :size="14" />
                                </button>
                            </form>

                            <div class="flex items-center gap-3">
                                <span class="flex-1 h-px bg-[var(--color-border)]"></span>
                                <span class="text-[11px] text-light font-semibold">ou</span>
                                <span class="flex-1 h-px bg-[var(--color-border)]"></span>
                            </div>

                            <p v-if="googleError" class="text-xs font-medium text-error -mt-1">{{ googleError }}</p>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <ButtonGoogleSignIn :label="googleButtonLabel" :disabled="googleLoading"
                                    @credential="handleGoogleCredential" @error="handleGoogleError" />
                                <button type="button"
                                    class="flex items-center justify-center gap-2 text-xs font-semibold text-main border border-default rounded-xs py-2.5 hover:bg-[var(--color-background)] cursor-pointer">
                                    <svg width="14" height="14" viewBox="0 0 23 23">
                                        <rect x="1" y="1" width="10" height="10" fill="#F25022" />
                                        <rect x="12" y="1" width="10" height="10" fill="#7FBA00" />
                                        <rect x="1" y="12" width="10" height="10" fill="#00A4EF" />
                                        <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
                                    </svg>
                                    {{ mode === 'login' ? 'Se connecter avec Microsoft' : "S'inscrire avec Microsoft" }}
                                </button>
                            </div>

                            <p class="text-center text-xs font-medium text-muted">
                                <template v-if="mode === 'login'">
                                    Pas encore de compte ?
                                    <button type="button" @click="switchMode('register')"
                                        class="text-primary font-semibold hover:underline cursor-pointer">Créer un
                                        compte</button>
                                </template>
                                <template v-else>
                                    Déjà un compte ?
                                    <button type="button" @click="switchMode('login')"
                                        class="text-primary font-semibold hover:underline cursor-pointer">Se
                                        connecter</button>
                                </template>
                            </p>
                            </template>
                        </div>
                    </Transition>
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
import loginIllustration from '../assets/login.png';
import LucidIcon from '../components/common/icon/LucidIcon.vue';
import FormField from '../components/common/forms/FormField.vue';
import TextInput from '../components/common/forms/TextInput.vue';
import ButtonGoogleSignIn from '../components/common/buttons/ButtonGoogleSignIn.vue';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

/**
 * Après connexion : mot de passe temporaire > absence de workspace >
 * page demandée avant la redirection vers /login (?redirect=) > dashboard.
 */
function goAfterLogin(hasWorkspace: boolean, mustChangePassword: boolean) {
    if (mustChangePassword) return router.push({ name: 'force-password' });
    if (!hasWorkspace) return router.push({ name: 'workspace-config' });

    const redirect = route.query.redirect;
    // uniquement un chemin interne, jamais une URL externe
    // /workspace (création) n'a pas de sens pour un compte qui a déjà un workspace
    if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        && !redirect.startsWith('/workspace')) {
        return router.push(redirect);
    }
    return router.push({ name: 'dashboard' });
}

const googleLoading = ref(false);
const googleError = ref('');

async function handleGoogleCredential(idToken: string) {
    googleLoading.value = true;
    googleError.value = '';
    const session = await authStore.loginWithGoogle(idToken);
    googleLoading.value = false;
    if (session) {
        goAfterLogin(Boolean(session.workspace), false);
    } else {
        googleError.value = authStore.error;
    }
}

function handleGoogleError(message: string) {
    googleError.value = message;
}

const googleButtonLabel = computed(() =>
    mode.value === 'login' ? 'Se connecter avec Google' : "S'inscrire avec Google"
);

const mode = ref<'login' | 'register'>(route.query.mode === 'register' ? 'register' : 'login');

const features = [
    { icon: 'ShieldCheck', title: 'Sécurisé', desc: 'Sécurité de niveau bancaire et conformité PCI DSS.' },
    { icon: 'Zap', title: 'Rapide', desc: 'Transactions en temps réel, 24/7.' },
    { icon: 'TrendingUp', title: 'Évolutif', desc: 'Conçu pour accompagner votre croissance.' },
    { icon: 'Headphones', title: 'Support dédié', desc: 'Une équipe à votre écoute.' },
];

const form = reactive({
    prenom: '',
    nom: '',
    // pré-rempli après l'acceptation d'une invitation (?email=)
    email: typeof route.query.email === 'string' ? route.query.email : '',
    entreprise: '',
    telephone: '',
    password: '',
    otp: '',
    confirmPassword: '',
    acceptTerms: false,
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const currentYear = new Date().getFullYear();

function switchMode(next: 'login' | 'register') {
    mode.value = next;
}

/** Retour du panneau OTP au formulaire de connexion (le mot de passe saisi est conservé). */
function backToLogin() {
    otpStep.value = false;
    form.otp = '';
    formError.value = '';
}

const passwordStrength = computed(() => {
    const value = form.password;
    if (!value) return null;
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (value.length >= 12) score++;

    if (score <= 1) return { label: 'Faible', level: 1, textClass: 'text-error', barClass: 'bg-error' };
    if (score <= 3) return { label: 'Moyen', level: 3, textClass: 'text-warning', barClass: 'bg-warning' };
    return { label: 'Fort', level: 5, textClass: 'text-success', barClass: 'bg-success' };
});

/**
 * Valide le formulaire d'inscription et retourne un message précis sur le premier
 * champ invalide, au lieu de désactiver silencieusement le bouton de soumission.
 */
function validateRegister(): string | null {
    if (!form.prenom.trim() || form.prenom.trim().length < 2) return 'Le prénom doit contenir au moins 2 caractères';
    if (!form.nom.trim() || form.nom.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères';
    if (!form.email.trim()) return "L'adresse e-mail est requise";
    if (!form.entreprise.trim()) return "Le nom de l'entreprise est requis";
    if (form.telephone.trim().length < 6) return 'Le numéro de téléphone est invalide';
    if (form.password.length < 6) return 'Le mot de passe doit contenir au moins 6 caractères';
    if (form.password !== form.confirmPassword) return 'Les mots de passe ne correspondent pas';
    if (!form.acceptTerms) return "Vous devez accepter les conditions d'utilisation";
    return null;
}

// 2FA : le mot de passe est validé, le serveur attend maintenant le code
const otpStep = ref(false);
/** Panneau affiché : le code OTP remplace tout le formulaire de connexion. */
const view = computed(() => (mode.value === 'login' && otpStep.value ? 'otp' : mode.value));
const formLoading = ref(false);
const formError = ref('');

async function handleSubmit() {
    if (mode.value === 'register') {
        const validationError = validateRegister();
        if (validationError) {
            formError.value = validationError;
            return;
        }

        formLoading.value = true;
        formError.value = '';
        const session = await authStore.register({
            firstname: form.prenom.trim(),
            lastname: form.nom.trim(),
            email: form.email.trim(),
            telephone: form.telephone.trim(),
            password: form.password,
        });
        formLoading.value = false;

        if (session && !('two_factor_required' in session)) {
            router.push({ name: 'workspace-config', query: { name: form.entreprise.trim() } });
        } else {
            formError.value = authStore.error || "Échec de l'inscription";
        }
        return;
    }

    if (otpStep.value) {
        if (form.otp.trim().length < 6) {
            formError.value = 'Le code de vérification doit contenir au moins 6 chiffres';
            return;
        }
    } else {
        if (!form.email.trim()) {
            formError.value = "L'adresse e-mail est requise";
            return;
        }
        if (!form.password) {
            formError.value = 'Le mot de passe est requis';
            return;
        }
    }

    formLoading.value = true;
    formError.value = '';
    const session = await authStore.login(form.email, form.password, otpStep.value ? form.otp.trim() : undefined);
    formLoading.value = false;

    if (session && 'two_factor_required' in session) {
        otpStep.value = true;
        form.otp = '';
        return;
    }

    if (session) {
        goAfterLogin(Boolean(session.workspace), session.user.is_temporary_password === true);
    } else {
        formError.value = authStore.error;
    }
}
</script>

<style scoped>
.form-switch-enter-active,
.form-switch-leave-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
}

.form-switch-enter-from,
.form-switch-leave-to {
    opacity: 0;
    transform: translateY(8px);
}
</style>
