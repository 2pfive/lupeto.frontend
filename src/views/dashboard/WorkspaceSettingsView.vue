<template>
    <main class="p-5 w-full flex flex-col gap-5 flex-1 min-h-0 overflow-y-auto">
        <PageHeader :icon="Building2" title="Paramètres du workspace"
            subtitle="Gérez les membres de votre workspace et suivez les invitations envoyées.">
            <ButtonOutline v-if="workspaceId" @click="openInviteForm">
                <UserPlus :size="14" />
                Inviter un membre
            </ButtonOutline>
        </PageHeader>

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
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                <KpiCard title="Workspace" :value="details.name" icon="Layers" color="primary">
                    <CodeChip :code="details.code" />
                </KpiCard>
                <KpiCard title="Membres" :value="`${details.members.length + 1}`" icon="User" color="blue" />
                <KpiCard title="Invitations en attente" :value="`${pendingCount}`" icon="Mail" color="warning" />
                <KpiCard title="Invitations expirées" :value="`${expiredCount}`" icon="Clock" color="violet">
                    <span class="text-light font-semibold">
                        {{ expiredCount ? 'À renvoyer via « Inviter un membre »' : 'Aucune invitation expirée' }}
                    </span>
                </KpiCard>
                <KpiCard title="Votre rôle" :value="authStore.isWorkspaceOwner ? 'Propriétaire' : 'Membre'"
                    icon="ShieldCheck" color="success" />
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                <DetailPanel :title="`Membres (${details.members.length + 1})`">
                    <div class="flex flex-col divide-y divide-[var(--color-border)]">
                        <MemberRow :account="details.owner" is-owner
                            :is-current-user="details.owner.id === authStore.user?.id" />
                        <MemberRow v-for="member in details.members" :key="member.account.id" :account="member.account"
                            :is-current-user="member.account.id === authStore.user?.id"
                            :removable="authStore.isWorkspaceOwner" @remove="askRemove(member.account)" />
                    </div>
                    <span v-if="!details.members.length" class="text-light text-xs font-semibold text-center py-4">
                        Vous êtes seul dans ce workspace pour l'instant.
                    </span>
                </DetailPanel>

                <DetailPanel :title="`Invitations (${workspaceStore.invitations.length})`">
                    <div v-if="workspaceStore.invitations.length" class="flex flex-col divide-y divide-[var(--color-border)]">
                        <InvitationRow v-for="invitation in workspaceStore.invitations" :key="invitation.id"
                            :invitation="invitation" @cancel="askCancel(invitation)" />
                    </div>
                    <span v-else class="text-light text-xs font-semibold text-center py-4">Aucune invitation envoyée.</span>
                </DetailPanel>
            </div>
        </template>

        <ConfirmModal v-if="pendingAction" :title="pendingAction.title" :message="pendingAction.message"
            :confirm-label="pendingAction.confirmLabel" danger :loading="actionLoading" :error="actionError"
            @confirm="runPendingAction" @cancel="closeConfirm" />
    </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Building2, UserPlus } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import PageHeader from '../../components/common/layout/PageHeader.vue';
import AlertMessage from '../../components/common/feedback/AlertMessage.vue';
import ButtonOutline from '../../components/common/buttons/ButtonOutline.vue';
import KpiCard from '../../components/common/kpi/KpiCard.vue';
import CodeChip from '../../components/common/tags/CodeChip.vue';
import DetailPanel from '../../components/common/appDetails/DetailPanel.vue';
import ConfirmModal from '../../components/common/modals/ConfirmModal.vue';
import MemberRow from '../../components/workspace/MemberRow.vue';
import InvitationRow from '../../components/workspace/InvitationRow.vue';
import InviteMemberModal from '../../components/common/modals/workspace/InviteMemberModal.vue';
import useAuthStore from '../../stores/auth';
import useWorkspaceStore, { type WorkspaceInvitation } from '../../stores/workspace';
import useModalManager from '../../stores/useModalManager.ts';
import type { WorkspaceAccount } from '../../services/workspace';
import { errorMessage } from '../../services/api/request';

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

const workspaceId = computed(() => authStore.workspace?.id ?? '')
const details = computed(() => workspaceStore.details)
const pendingCount = computed(() =>
    workspaceStore.invitations.filter((i) => i.status === 'PENDING' && new Date(i.expires_at) > new Date()).length
)
// Une invitation PENDING dépassée n'est marquée EXPIRED en base qu'à sa
// prochaine consultation : on compte donc les deux cas.
const expiredCount = computed(() =>
    workspaceStore.invitations.filter((i) =>
        i.status === 'EXPIRED' || (i.status === 'PENDING' && new Date(i.expires_at) <= new Date())
    ).length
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

// Le workspace n'est pas persisté : il arrive avec /client/me au démarrage de l'app.
watch(workspaceId, load, { immediate: true })
</script>
