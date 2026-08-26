import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { MerchantAppService, type CreateMerchantAppDTO } from "../services/merchant-app";
import { adaptMerchantAppsToRows, adaptMerchantAppToRow } from "../adapters/merchant-app.adapter";
import type { AppRow } from "../data/merchantApps";


export const useAppStore = defineStore('app-merchant', () => {

    const appList = ref<AppRow[]>([])
    const loading = ref(false);
    const error = ref('');
    const creating = ref(false);
    const createError = ref('');
    const selectedApp = ref<AppRow>()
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
            appList.value = adaptMerchantAppsToRows(apiResponse.data.items)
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
            const row = adaptMerchantAppToRow(apiResponse.data)
            appList.value.unshift(row)
            return apiResponse.data
        } catch (err: any) {
            createError.value = err.message || "Échec de la création de l'application marchande";
            throw err;
        } finally {
            creating.value = false
        }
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
    }

})
