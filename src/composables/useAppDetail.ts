import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useAppStore } from '../stores/app-merchant';
import useAuthStore from '../stores/auth';
import useModalManager from '../stores/useModalManager';
import { MerchantAppService, type MerchantAppDTO } from '../services/merchant-app';
import {
    adaptApiKeysToUi, adaptRedirectUrlsToUi, adaptWhitelistIpsToUi,
    adaptAuditLogsToActivity, adaptAuditLogsToJournal,
    type BackendRedirectUrl, type BackendWhitelistIp, type BackendAuditLog,
} from '../adapters/app-detail.adapter';

/**
 * Source unique des données d'une application marchande pour la page de détail
 * et ses sous-modules (clés API, URLs de redirection, IPs autorisées, activité).
 *
 * Récupère l'application dans le store (en chargeant la liste du workspace si
 * nécessaire), puis son détail complet via l'API, et recharge automatiquement
 * après la fermeture d'une modale de formulaire.
 */
export function useAppDetail() {
    const route = useRoute();
    const modal = useModalManager();
    const appStore = useAppStore();
    const authStore = useAuthStore();
    const { appList, loading: listLoading } = storeToRefs(appStore);

    const appId = computed(() => String(route.params.id ?? ''));
    const app = computed(() => appList.value.find(row => String(row.id) === appId.value));

    const detail = ref<MerchantAppDTO | null>(null);
    const detailLoading = ref(false);
    const error = ref('');

    const loading = computed(() => listLoading.value || detailLoading.value);

    const apiKeys = computed(() => adaptApiKeysToUi(detail.value?.apiKeys ?? []));
    const redirectUrls = computed(() => adaptRedirectUrlsToUi((detail.value?.redirect_ursl ?? []) as BackendRedirectUrl[]));
    const whitelistIps = computed(() => adaptWhitelistIpsToUi((detail.value?.white_list ?? []) as BackendWhitelistIp[]));

    const auditLogs = computed(() => (detail.value?.audit_logs ?? []) as BackendAuditLog[]);
    const activity = computed(() => adaptAuditLogsToActivity(auditLogs.value));
    const journal = computed(() => adaptAuditLogsToJournal(auditLogs.value));

    async function reload() {
        if (!appId.value) return;
        detailLoading.value = true;
        error.value = '';
        try {
            const response = await MerchantAppService.getById(appId.value);
            const payload = (response?.data && typeof response.data === 'object') ? response.data : response;
            detail.value = payload ?? null;
        } catch (err: any) {
            error.value = err?.message || "Échec du chargement des détails de l'application";
        } finally {
            detailLoading.value = false;
        }
    }

    async function load() {
        detail.value = null;
        if (!app.value && authStore.workspace?.id) {
            await appStore.fetchApp(authStore.workspace.id);
        }
        await reload();
    }

    watch(() => route.params.id, load, { immediate: true });

    // Une modale de formulaire qui se ferme = une création/suppression possible.
    let modalWasOpen = modal.formModal.isOpen;
    watch(() => modal.formModal.isOpen, (open) => {
        if (modalWasOpen && !open) reload();
        modalWasOpen = open;
    });

    return {
        appId,
        app,
        detail,
        loading,
        error,
        apiKeys,
        redirectUrls,
        whitelistIps,
        activity,
        journal,
        reload,
    };
}
