import { defineStore } from "pinia";
import { computed, ref } from "vue";
import {
    MerchantAppService,
    type CreateMerchantAppDTO,
    type UpdateMerchantAppDTO,
    type MerchantAppEnvironment,
} from "../services/merchant-app";
import {
    adaptMerchantAppsToRows,
    adaptMerchantAppToRow,
    mapEnvironment,
    mapStatus,
} from "../adapters/merchant-app.adapter";
import type { AppRow } from "../data/merchantApps";
import { WorkspaceService } from "../services/workspace";
import type { AccountNames } from "../adapters/merchant-app.adapter";


export const useAppStore = defineStore('app-merchant', () => {

    const appList = ref<AppRow[]>([])
    const loading = ref(false);
    const error = ref('');
    const creating = ref(false);
    const createError = ref('');
    const selectedApp = ref<AppRow>()
    // id de compte -> « Prénom Nom », pour afficher « Créée par » sans exposer d'UUID
    const accountNames = ref<AccountNames>({})

    async function loadAccountNames(workspace_id: string) {
        try {
            const { data } = await WorkspaceService.getWorkspaceById(workspace_id)
            const names: AccountNames = {}
            for (const account of [data.owner, ...data.members.map((m) => m.account)]) {
                if (account?.id) names[account.id] = `${account.firstname} ${account.lastname}`.trim() || account.email
            }
            accountNames.value = names
        } catch {
            // non bloquant : sans les noms, la colonne affiche « Ancien membre »
        }
    }
    const summary = computed(() => {
        const total = appList.value.length;
        const active = appList.value.filter((app) => app.statut === 'valide').length;
        const sandbox = appList.value.filter((app) => app.environnement === 'SANDBOX');
        const production = appList.value.filter((app) => app.environnement === 'PRODUCTION');
        const suspended = appList.value.filter((app) => app.statut === 'suspended').length;
        const disabled = appList.value.filter((app) => app.statut === 'disabled').length;
        const apiKeysActive = appList.value.reduce(
            (totalKeys, app) => totalKeys + (app.apiKeysActive ?? app.clesApi),
            0,
        );

        return {
            total,
            active,
            inactive: total - active,
            sandbox: {
                total: sandbox.length,
                active: sandbox.filter((app) => app.statut === 'valide').length,
                inactive: sandbox.filter((app) => app.statut !== 'valide').length,
            },
            production: production.length,
            suspended,
            disabled,
            actionsRequired: suspended + disabled,
            apiKeysActive,
            apiKeysPublic: apiKeysActive,
            apiKeysSecret: apiKeysActive,
        };
    });

    async function fetchApp(workspace_id?: string) {
        if (!workspace_id) {
            appList.value = []
            return []
        }

        loading.value = true
        error.value = ''
        try {
            const apiResponse = await MerchantAppService.getAll(workspace_id)

            if (!apiResponse.data.items) throw new Error("Erreur lors de la récupération des applications marchandes")
            await loadAccountNames(workspace_id)
            appList.value = adaptMerchantAppsToRows(apiResponse.data.items, accountNames.value)
            return appList.value
        } catch (err: any) {
            error.value = err.message || "Échec de la connexion Google";
            return null;
        } finally {
            loading.value = false
        }
    }

    async function createApp(dto: CreateMerchantAppDTO) {
        creating.value = true
        createError.value = ''
        try {
            const apiResponse = await MerchantAppService.create(dto)
            if (!apiResponse.data?.id) throw new Error("L'application créée n'a pas été retournée par le serveur")
            const row = adaptMerchantAppToRow(apiResponse.data, accountNames.value)
            appList.value.unshift(row)
            return apiResponse.data
        } catch (err: any) {
            createError.value = err.message || "Échec de la création de l'application marchande";
            throw err;
        } finally {
            creating.value = false
        }
    }


    /**
     * Supprime definitivement une application et la retire de la liste locale.
     * Utilise a l'annulation d'une creation en cours et par l'action
     * « Supprimer l'application ».
     */
    async function purgeApp(application_id: string) {
        await MerchantAppService.purge(application_id)
        removeFromList(application_id)
    }

    function removeFromList(application_id: string) {
        const index = appList.value.findIndex(row => String(row.id) === application_id)
        if (index !== -1) appList.value.splice(index, 1)
    }

    function findRow(application_id: string) {
        return appList.value.find(row => String(row.id) === application_id)
    }

    /**
     * Les routes de changement de statut et d'environnement renvoient
     * l'application sans ses relations : on ne recopie donc que les champs
     * concernes, sinon `clesApi` et les compteurs seraient remis a zero.
     */
    function applyStatusPatch(application_id: string, updated: any) {
        const row = findRow(application_id)
        if (!row || !updated) return

        if (updated.status !== undefined) row.statut = mapStatus(updated.status)
        if (updated.environment !== undefined) row.environnement = mapEnvironment(updated.environment)
    }

    function unwrap(response: any) {
        return response?.data ?? response
    }

    async function suspendApp(application_id: string) {
        const updated = unwrap(await MerchantAppService.suspend(application_id))
        applyStatusPatch(application_id, updated)
        return updated
    }

    async function activateApp(application_id: string) {
        const updated = unwrap(await MerchantAppService.activate(application_id))
        applyStatusPatch(application_id, updated)
        return updated
    }

    async function disableApp(application_id: string) {
        const updated = unwrap(await MerchantAppService.disable(application_id))
        applyStatusPatch(application_id, updated)
        return updated
    }

    async function switchEnvironment(application_id: string, environment: MerchantAppEnvironment) {
        const updated = unwrap(environment === 'PRODUCTION'
            ? await MerchantAppService.switchToProduction(application_id)
            : await MerchantAppService.switchToSandbox(application_id))
        // membre non propriétaire : une demande est créée, l'application ne change pas encore
        if (!updated?.pending_approval) applyStatusPatch(application_id, updated)
        return updated
    }

    /** Mise a jour des champs editables ; la ligne de liste est reconstruite. */
    async function updateApp(application_id: string, dto: UpdateMerchantAppDTO) {
        const updated = unwrap(await MerchantAppService.update(application_id, dto))
        const index = appList.value.findIndex(row => String(row.id) === application_id)

        if (index !== -1 && updated?.id) {
            const previous = appList.value[index]
            // L'API ne renvoie pas les relations : on preserve les compteurs
            // deja connus pour cette ligne.
            appList.value[index] = {
                ...adaptMerchantAppToRow(updated, accountNames.value),
                clesApi: previous.clesApi,
                apiKeysActive: previous.apiKeysActive,
                avatarIndex: previous.avatarIndex,
            }
        }

        return updated
    }

    return {
        appList,
        loading,
        error,
        creating,
        createError,
        selectedApp,
        summary,
        fetchApp,
        createApp,
        updateApp,
        purgeApp,
        suspendApp,
        activateApp,
        disableApp,
        switchEnvironment,
    }

})
