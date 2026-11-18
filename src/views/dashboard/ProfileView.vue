<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="CircleUser" title="Mon profil"
            subtitle="Consultez les informations de votre compte et gérez sa sécurité." />

        <div v-if="!user" class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement du profil…</span>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <DetailPanel title="Informations du compte">
                <div class="flex items-center gap-3 pb-3 border-b border-default">
                    <div class="w-12 h-12 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold shrink-0">
                        {{ initials }}
                    </div>
                    <div class="flex flex-col min-w-0">
                        <span class="text-sm font-extrabold text-main truncate">{{ user.firstname }} {{ user.lastname }}</span>
                        <span class="text-xs text-light truncate">{{ user.email }}</span>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <InfoItem label="Prénom" :value="user.firstname" />
                    <InfoItem label="Nom" :value="user.lastname" />
                    <InfoItem label="Email" :value="user.email" />
                    <InfoItem label="Téléphone" :value="user.telephone || '—'" />
                    <InfoItem label="Rôle" :value="roleLabel(authStore.roles[0])" />
                    <InfoItem label="Workspace" :value="authStore.workspace?.name ?? 'Aucun'" />
                    <InfoItem label="Statut du compte" :value="statusLabel" />
                    <InfoItem label="Membre depuis" :value="createdAtLabel" />
                </div>
            </DetailPanel>

            <div class="flex flex-col gap-5">
                <KycVerificationCard />

                <DetailPanel title="Sécurité">
                    <ChangePasswordForm v-if="user.has_password !== false" />
                    <AlertMessage v-else tone="info">
                        Votre compte utilise la connexion Google : aucun mot de passe LupétoPay ne lui est associé.
                        La sécurité de votre accès est gérée par votre compte Google.
                    </AlertMessage>
                </DetailPanel>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { CircleUser } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import InfoItem from '../../components/common/info/InfoItem.vue';
import ChangePasswordForm from '../../components/profile/ChangePasswordForm.vue';
import KycVerificationCard from '../../components/profile/KycVerificationCard.vue';
import useAuthStore from '../../stores/auth';
import { roleLabel } from '../../utils/roles';

const authStore = useAuthStore()
const user = computed(() => authStore.user)

const initials = computed(() =>
    `${user.value?.firstname?.charAt(0) ?? ''}${user.value?.lastname?.charAt(0) ?? ''}`.toUpperCase() || '?'
)

const STATUS_LABELS: Record<string, string> = {
    ACTIVE: 'Actif',
    SUSPENDED: 'Suspendu',
    INACTIVE: 'Inactif',
}

const statusLabel = computed(() => STATUS_LABELS[user.value?.status ?? ''] ?? '—')

const createdAtLabel = computed(() => {
    if (!user.value?.created_at) return '—'
    return new Date(user.value.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
})
</script>
