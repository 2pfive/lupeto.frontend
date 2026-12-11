<template>
    <SettingsSection title="Membres et accès"
        description="Invitez des collaborateurs, attribuez-leur un rôle et suivez les invitations envoyées.">
        <template #actions>
            <button v-can="'workspace_member:add'" v-if="workspaceId" type="button" @click="openInviteForm"
                class="flex items-center gap-2 bg-primary text-white text-xs font-semibold px-3 py-2 rounded-xs cursor-pointer transition-opacity hover:opacity-90">
                <UserPlus :size="14" />
                Inviter un membre
            </button>
        </template>

        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <div v-if="!workspaceId && !authStore.loading" class="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <span class="text-main font-bold">Aucun workspace</span>
            <span class="text-light text-xs">Votre compte n'est rattaché à aucun workspace pour le moment.</span>
            <ButtonOutline @click="router.push({ name: 'workspace-config' })">Créer un workspace</ButtonOutline>
        </div>

        <div v-else-if="(workspaceStore.loading || authStore.loading) && !details" class="flex flex-col items-center justify-center gap-3 py-24">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
            <span class="text-xs font-semibold text-muted">Chargement du workspace…</span>
        </div>

        <template v-else-if="details">
            <!-- Onglets -->
            <TabSwitch v-model="tab" :tabs="tabs" />

            <!-- Résumé -->
            <div class="flex items-baseline gap-2 -my-1">
                <span class="text-2xl font-bold text-main">
                    {{ tab === 'members' ? totalMembers : workspaceStore.invitations.length }}
                </span>
                <span class="text-xs text-muted">
                    {{ tab === 'members' ? "membre(s) dans l'équipe" : 'invitation(s) envoyée(s)' }}
                </span>
            </div>

            <!-- Filtres -->
            <div class="flex items-center gap-2">
                <label
                    class="flex items-center gap-2 flex-1 max-w-xl px-3 py-2 rounded-xs border border-[var(--color-border)] bg-white text-light focus-within:border-[var(--color-primary)] transition-colors">
                    <SearchIcon :size="14" class="shrink-0" />
                    <input v-model="query" type="text" placeholder="Rechercher par nom ou e-mail"
                        class="flex-1 min-w-0 text-xs text-main placeholder:text-light outline-none bg-transparent">
                </label>
                <div v-if="tab === 'members'" class="w-44">
                    <SelectInput v-model="roleFilter" :options="roleOptions" placeholder="Rôle" />
                </div>
            </div>

            <!-- Tableau des membres -->
            <div v-if="tab === 'members'" class="flex flex-col bg-white rounded-xs border border-default">
                <div class="grid grid-cols-[1fr_300px_40px] gap-3 px-4 py-3 text-xs font-semibold text-muted border-b border-default">
                    <span>Nom ({{ filteredMembers.length }})</span>
                    <span>Rôle</span>
                    <span />
                </div>
                <div class="flex flex-col divide-y divide-[var(--color-border)]">
                    <MemberRow v-for="row in filteredMembers" :key="row.account.id" :account="row.account"
                        :is-owner="row.isOwner" :is-current-user="row.account.id === authStore.user?.id"
                        :removable="!row.isOwner && authStore.isWorkspaceOwner"
                        :role-editable="!row.isOwner && authStore.isWorkspaceOwner" :role-options="WORKSPACE_ROLES"
                        :role-saving="roleSavingId === row.account.id"
                        @remove="askRemove(row.account)" @change-role="changeRole(row.account, $event)" />
                </div>
                <span v-if="!filteredMembers.length" class="text-light text-xs font-semibold text-center py-8">
                    Aucun membre ne correspond à votre recherche.
                </span>
            </div>

            <!-- Tableau des invitations -->
            <div v-else class="flex flex-col bg-white rounded-xs border border-default">
                <div class="grid grid-cols-[1fr_180px_40px] gap-3 px-4 py-3 text-xs font-semibold text-muted border-b border-default">
                    <span>E-mail ({{ filteredInvitations.length }})</span>
                    <span>Statut</span>
                    <span />
                </div>
                <div class="flex flex-col divide-y divide-[var(--color-border)]">
                    <InvitationRow v-for="invitation in filteredInvitations" :key="invitation.id"
                        :invitation="invitation" @cancel="askCancel(invitation)" />
                </div>
                <span v-if="!filteredInvitations.length" class="text-light text-xs font-semibold text-center py-8">
                    {{ workspaceStore.invitations.length ? 'Aucune invitation ne correspond à votre recherche.' : 'Aucune invitation envoyée.' }}
                </span>
            </div>
        </template>

        <ConfirmModal v-if="pendingAction" :title="pendingAction.title" :message="pendingAction.message"
            :confirm-label="pendingAction.confirmLabel" danger :loading="actionLoading" :error="actionError"
            @confirm="runPendingAction" @cancel="closeConfirm" />
    </SettingsSection>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Search as SearchIcon, UserPlus } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SettingsSection from '../../components/settings/SettingsSection.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import TabSwitch from '../../components/common/tabs/TabSwitch.vue';
import SelectInput from '../../components/common/forms/SelectInput.vue';
import ConfirmModal from '../../components/common/modals/ConfirmModal.vue';
import MemberRow from '../../components/workspace/MemberRow.vue';
import InvitationRow from '../../components/workspace/InvitationRow.vue';
import InviteMemberModal from '../../components/common/modals/workspace/InviteMemberModal.vue';
import useAuthStore from '../../stores/auth';
import useWorkspaceStore, { type WorkspaceInvitation } from '../../stores/workspace';
import useModalManager from '../../stores/useModalManager.ts';
import type { WorkspaceAccount } from '../../services/workspace';
import { errorMessage } from '../../services/api/request';
import { roleLabel, WORKSPACE_ROLES } from '../../utils/roles';
import { SecurityService } from '../../services/security';

interface PendingAction {
    title: string
    message: string
    confirmLabel: string
    run: () => Promise<void>
}

const router = useRouter()
const authStore = useAuthStore()
const workspaceStore = useWorkspaceStore()
const modal = useModalManager()

const error = ref('')
const pendingAction = ref<PendingAction | null>(null)
const actionLoading = ref(false)
const actionError = ref('')

const tab = ref<'members' | 'invitations'>('members')
const query = ref('')
const roleFilter = ref('')

const workspaceId = computed(() => authStore.workspace?.id ?? '')
const details = computed(() => workspaceStore.details)
const totalMembers = computed(() => (details.value ? details.value.members.length + 1 : 0))

// Une invitation PENDING dépassée n'est marquée EXPIRED en base qu'à sa
// prochaine consultation : on la considère donc comme expirée côté client.
const pendingCount = computed(() =>
    workspaceStore.invitations.filter((i) => i.status === 'PENDING' && new Date(i.expires_at) > new Date()).length
)

const tabs = computed(() => [
    { value: 'members' as const, label: 'Membres', badge: 0 },
    { value: 'invitations' as const, label: 'Invitations', badge: pendingCount.value },
])

const roleOptions = [
    { label: 'Tous les rôles', value: '' },
    { label: 'Propriétaire', value: 'owner' },
    ...WORKSPACE_ROLES,
]

const memberRows = computed(() => {
    if (!details.value) return []
    return [
        { account: details.value.owner, isOwner: true },
        ...details.value.members.map((m) => ({ account: m.account, isOwner: false })),
    ]
})

function matches(text: string) {
    return text.toLowerCase().includes(query.value.trim().toLowerCase())
}

const filteredMembers = computed(() =>
    memberRows.value.filter(({ account, isOwner }) => {
        const role = isOwner ? 'owner' : account.role
        if (roleFilter.value && role !== roleFilter.value) return false
        return matches(`${account.firstname} ${account.lastname} ${account.email}`)
    })
)

const filteredInvitations = computed(() =>
    workspaceStore.invitations.filter((i) => matches(`${i.email} ${roleLabel(i.role?.name)}`))
)

async function load() {
    if (!workspaceId.value) return
    error.value = ''
    try {
        await workspaceStore.loadWorkspaceDetails(workspaceId.value)
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger le workspace')
    }
}

const roleSavingId = ref('')

async function changeRole(account: WorkspaceAccount, role: string) {
    if (role === account.role) return
    roleSavingId.value = account.id
    error.value = ''
    try {
        await SecurityService.changeMemberRole(workspaceId.value, account.id, role)
        // recharge : les rôles viennent du backend (source de vérité)
        await workspaceStore.loadWorkspaceDetails(workspaceId.value)
    } catch (err) {
        error.value = errorMessage(err, 'Le changement de rôle a échoué')
        await load()
    } finally {
        roleSavingId.value = ''
    }
}

function openInviteForm() {
    modal.openFormModal(InviteMemberModal, { workspaceId: workspaceId.value })
}

function askRemove(account: WorkspaceAccount) {
    pendingAction.value = {
        title: 'Retirer ce membre ?',
        message: `${account.firstname} ${account.lastname} (${account.email}) perdra immédiatement l'accès au workspace et à ses applications.`,
        confirmLabel: 'Retirer',
        run: () => workspaceStore.removeMember(workspaceId.value, account.id),
    }
}

function askCancel(invitation: WorkspaceInvitation) {
    pendingAction.value = {
        title: "Annuler l'invitation ?",
        message: `Le lien envoyé à ${invitation.email} ne sera plus utilisable.`,
        confirmLabel: "Annuler l'invitation",
        run: () => workspaceStore.cancelInvitation(workspaceId.value, invitation.id),
    }
}

async function runPendingAction() {
    if (!pendingAction.value) return
    actionLoading.value = true
    actionError.value = ''
    try {
        await pendingAction.value.run()
        closeConfirm()
    } catch (err) {
        actionError.value = errorMessage(err, "L'action a échoué")
    } finally {
        actionLoading.value = false
    }
}

function closeConfirm() {
    pendingAction.value = null
    actionError.value = ''
}

watch(tab, () => { query.value = '' })

// Le workspace n'est pas persisté : il arrive avec /client/me au démarrage de l'app.
watch(workspaceId, load, { immediate: true })
</script>
