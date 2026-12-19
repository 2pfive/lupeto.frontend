<template>
    <div v-if="!user" class="flex flex-col items-center justify-center gap-3 py-24">
        <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
        <span class="text-xs font-semibold text-muted">Chargement du profil…</span>
    </div>

    <template v-else>
        <SettingsSection title="Informations personnelles" description="Les informations rattachées à votre compte LupétoPay.">
            <template #actions>
                <button v-if="!editing && !profileLock.locked" type="button" @click="editing = true"
                    class="flex items-center gap-1.5 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 cursor-pointer hover:bg-[var(--color-surface-hover)]">
                    <Pencil :size="13" /> Modifier
                </button>
                <span v-else-if="profileLock.locked" class="flex items-center gap-1.5 text-[11px] font-semibold text-light">
                    <Lock :size="12" /> Verrouillé
                </span>
            </template>

            <AlertMessage v-if="profileLock.locked" tone="info">{{ profileLock.reason }}</AlertMessage>
            <AlertMessage v-if="saved" tone="success">Votre profil a été mis à jour.</AlertMessage>

            <div class="flex items-center gap-4">
                <UserAvatar :src="user.avatar" :firstname="user.firstname" :lastname="user.lastname" :size="64" />
                <div class="flex flex-col gap-1 min-w-0">
                    <span class="text-sm font-bold text-main truncate">{{ user.firstname }} {{ user.lastname }}</span>
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-xs text-muted truncate">{{ user.email }}</span>
                        <TagComponent color="primary">{{ roleLabel(authStore.roles[0]) }}</TagComponent>
                    </div>
                    <div class="flex items-center gap-3 pt-0.5">
                        <button type="button" :disabled="avatarBusy" @click="avatarInput?.click()"
                            class="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer disabled:opacity-50">
                            <Camera :size="13" /> {{ user.avatar ? 'Changer la photo' : 'Ajouter une photo' }}
                        </button>
                        <button v-if="user.avatar" type="button" :disabled="avatarBusy" @click="removeAvatar"
                            class="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-error cursor-pointer disabled:opacity-50">
                            <Trash2 :size="13" /> Supprimer
                        </button>
                        <input ref="avatarInput" type="file" class="hidden" :accept="AVATAR_TYPES.join(',')" @change="onAvatarPicked" />
                    </div>
                </div>
            </div>
            <AlertMessage v-if="avatarError">{{ avatarError }}</AlertMessage>

            <ProfileEditForm v-if="editing" @saved="onSaved" @cancel="editing = false" />
            <dl v-else class="border border-default rounded-xs px-4">
                <div v-for="row in rows" :key="row.label"
                    class="grid grid-cols-[160px_1fr] gap-4 py-3 border-b border-[var(--color-border-light)] last:border-b-0 text-xs">
                    <dt class="text-muted">{{ row.label }}</dt>
                    <dd class="font-semibold text-main min-w-0 truncate">{{ row.value }}</dd>
                </div>
            </dl>
        </SettingsSection>

        <SettingsSection title="Vérification d'identité (KYC)"
            description="Votre dossier KYC conditionne le passage de vos applications en production.">
            <KycVerificationCard />
        </SettingsSection>
    </template>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Camera, Lock, Pencil, Trash2 } from 'lucide-vue-next';
import UserAvatar from '../../components/common/avatar/UserAvatar.vue';
import { AVATAR_TYPES, resizeToAvatar } from '../../utils/image';
import { errorMessage } from '../../services/api/request';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SettingsSection from '../../components/settings/SettingsSection.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../components/common/tags/TagComponent.vue';
import ProfileEditForm from '../../components/profile/ProfileEditForm.vue';
import KycVerificationCard from '../../components/profile/KycVerificationCard.vue';
import { AuthService } from '../../services/auth';
import useAuthStore from '../../stores/auth';
import { roleLabel } from '../../utils/roles';

const authStore = useAuthStore()
const user = computed(() => authStore.user)

const editing = ref(false)
const saved = ref(false)
const profileLock = ref<{ locked: boolean; reason?: string }>({ locked: false })

const avatarInput = ref<HTMLInputElement | null>(null)
const avatarBusy = ref(false)
const avatarError = ref('')

async function saveAvatar(avatar: string | null) {
    avatarBusy.value = true
    avatarError.value = ''
    try {
        await AuthService.updateAvatar(avatar)
        authStore.updateUserInfo({ avatar })
    } catch (err) {
        avatarError.value = errorMessage(err, 'La photo n\'a pas pu être enregistrée.')
    } finally {
        avatarBusy.value = false
    }
}

async function onAvatarPicked(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    avatarError.value = ''
    try {
        await saveAvatar(await resizeToAvatar(file))
    } catch (err) {
        avatarError.value = errorMessage(err, "Impossible de traiter l'image.")
    }
}

const removeAvatar = () => saveAvatar(null)

function onSaved() {
    editing.value = false
    saved.value = true
}

// Informatif : le backend refuse de toute façon la modification quand le profil est verrouillé.
onMounted(async () => {
    try {
        profileLock.value = (await AuthService.getProfileLock()).data
    } catch {
        // Statut inconnu : le bouton reste disponible, le serveur tranchera.
    }
})

const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Actif', SUSPENDED: 'Suspendu', INACTIVE: 'Inactif' }

const createdAtLabel = computed(() => {
    if (!user.value?.created_at) return '—'
    return new Date(user.value.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })
})

const rows = computed(() => [
    { label: 'Prénom', value: user.value?.firstname || '—' },
    { label: 'Nom', value: user.value?.lastname || '—' },
    { label: 'Adresse e-mail', value: user.value?.email || '—' },
    { label: 'Téléphone', value: user.value?.telephone || '—' },
    { label: 'Workspace', value: authStore.workspace?.name ?? 'Aucun' },
    { label: 'Statut du compte', value: STATUS_LABELS[user.value?.status ?? ''] ?? '—' },
    { label: 'Membre depuis', value: createdAtLabel.value },
])
</script>
