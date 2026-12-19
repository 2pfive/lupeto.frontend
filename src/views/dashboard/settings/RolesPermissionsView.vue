<template>
    <SettingsSection title="Rôles et permissions"
        description="Chaque membre du workspace a un rôle qui définit ce qu'il peut faire. Le propriétaire peut changer le rôle d'un membre depuis « Membres et accès ».">
        <template #actions>
            <RouterLink :to="{ name: 'settings-workspace' }"
                class="flex items-center gap-2 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2 hover:bg-[var(--color-surface-hover)]">
                <Users :size="14" /> Gérer les membres
            </RouterLink>
        </template>

        <AlertMessage v-if="error">{{ error }}</AlertMessage>

        <div v-if="loading && !roles.length" class="flex justify-center py-16">
            <ThreeDotsBounceIcon height="2.5em" class="text-primary" />
        </div>

        <template v-else-if="roles.length">
            <!-- Résumé des rôles -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <article v-for="role in roles" :key="role.id" class="flex flex-col gap-2 p-4 rounded-xs border border-default">
                    <div class="flex items-center justify-between gap-2">
                        <h3 class="text-xs font-bold text-main">{{ displayName(role.name) }}</h3>
                        <TagComponent :color="role.assignable ? 'primary' : 'warning'">
                            {{ role.assignable ? 'Attribuable' : 'Propriétaire' }}
                        </TagComponent>
                    </div>
                    <p class="text-xs text-muted leading-relaxed">{{ summary(role) }}</p>
                    <span class="text-[11px] font-semibold text-light">{{ role.permissions.length }} permission(s)</span>
                </article>
            </div>

            <!-- Matrice -->
            <div class="border border-default rounded-xs overflow-x-auto">
                <table class="w-full text-xs border-collapse">
                    <caption class="sr-only">Permissions accordées à chaque rôle</caption>
                    <thead>
                        <tr class="bg-[var(--color-background)] border-b border-default">
                            <th scope="col" class="text-left font-semibold text-muted px-4 py-3 min-w-64">Permission</th>
                            <th v-for="role in roles" :key="role.id" scope="col" class="text-center font-semibold text-main px-4 py-3 w-36">
                                {{ displayName(role.name) }}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <template v-for="group in groups" :key="group.key">
                            <tr class="bg-[var(--color-background)]">
                                <th :colspan="roles.length + 1" scope="colgroup"
                                    class="text-left px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider text-light border-y border-default">
                                    {{ group.label }}
                                </th>
                            </tr>
                            <tr v-for="permission in group.permissions" :key="permission.code" class="border-b border-[var(--color-border-light)] last:border-b-0">
                                <th scope="row" class="text-left font-normal px-4 py-2.5">
                                    <span class="block text-main font-semibold">{{ permissionLabel(permission) }}</span>
                                </th>
                                <td v-for="role in roles" :key="role.id" class="text-center px-4 py-2.5">
                                    <template v-if="has(role, permission.code)">
                                        <Check :size="16" class="inline text-success" aria-hidden="true" />
                                        <span class="sr-only">Autorisé</span>
                                    </template>
                                    <template v-else>
                                        <Minus :size="16" class="inline text-[var(--color-border)]" aria-hidden="true" />
                                        <span class="sr-only">Non autorisé</span>
                                    </template>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>
        </template>
    </SettingsSection>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Check, Minus, Users } from 'lucide-vue-next';
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import SettingsSection from '../../../components/settings/SettingsSection.vue';
import AlertMessage from '../../../components/common/feedback/AlertMessage.vue';
import TagComponent from '../../../components/common/tags/TagComponent.vue';
import { SecurityService, type ClientRoleInfo, type RolePermission } from '../../../services/security';
import { errorMessage } from '../../../services/api/request';
import { roleLabel } from '../../../utils/roles';

const roles = ref<ClientRoleInfo[]>([])
const loading = ref(false)
const error = ref('')

const DOMAIN_LABELS: Record<string, string> = {
    api_key: 'Clés API', application: 'Applications', client: 'Compte', workspace: 'Workspace',
    workspace_member: 'Membres', workspace_role: 'Rôles', webhook: 'Webhooks', transaction: 'Transactions', payment: 'Paiements',
}

const displayName = (name: string) => (name === 'super_admin' ? 'Propriétaire' : roleLabel(name))

function summary(role: ClientRoleInfo) {
    if (role.name === 'super_admin') return 'Contrôle total du workspace : applications, clés API, membres et paramètres.'
    return role.description || 'Rôle du workspace.'
}

const ACTION_LABELS: Record<string, string> = {
    create: 'Créer', read: 'Voir', read_one: 'Voir', update: 'Modifier', delete: 'Supprimer', revoke: 'Révoquer',
    rotate: 'Régénérer', add: 'Ajouter', remove: 'Retirer', assign: 'Attribuer',
}

/** Libellé lisible : la description du backend, sinon « Action · domaine ». Jamais le code brut. */
function permissionLabel(permission: RolePermission) {
    if (permission.description) return permission.description
    const [domain, action = ''] = permission.code.split(':')
    const domainLabel = (DOMAIN_LABELS[domain] ?? domain.replace(/_/g, ' ')).toLowerCase()
    return `${ACTION_LABELS[action] ?? action.replace(/_/g, ' ')} · ${domainLabel}`
}

function has(role: ClientRoleInfo, code: string) {
    return role.permissions.some((p) => p.code === code)
}

// toutes les permissions rencontrées, regroupées par domaine (préfixe avant « : »)
const groups = computed(() => {
    const all = new Map<string, RolePermission>()
    for (const role of roles.value) for (const p of role.permissions) all.set(p.code, p)

    const byDomain = new Map<string, RolePermission[]>()
    for (const permission of [...all.values()].sort((a, b) => a.code.localeCompare(b.code))) {
        const domain = permission.code.split(':')[0]
        byDomain.set(domain, [...(byDomain.get(domain) ?? []), permission])
    }
    return [...byDomain.entries()].map(([key, permissions]) => ({
        key,
        label: DOMAIN_LABELS[key] ?? key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
        permissions,
    }))
})

onMounted(async () => {
    loading.value = true
    try {
        roles.value = (await SecurityService.roles()).data
    } catch (err) {
        error.value = errorMessage(err, 'Impossible de charger les rôles')
    } finally {
        loading.value = false
    }
})
</script>
