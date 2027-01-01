import { computed, ref, watch } from 'vue';
import useAuthStore from '../stores/auth';
import { MerchantAppService, type WorkspaceLimitsDTO } from '../services/merchant-app';

/**
 * Limites de production accordées au workspace actif, et places occupées.
 * Information d'appoint : si elle manque, rien n'est bloqué ici, le backend contrôle de toute façon.
 */
export function useWorkspaceLimits() {
    const authStore = useAuthStore();
    const usage = ref<WorkspaceLimitsDTO | null>(null);

    const limits = computed(() => usage.value?.limits ?? null);
    const productionUsed = computed(() => usage.value?.production_apps_used ?? 0);
    const productionFull = computed(() => !!limits.value && productionUsed.value >= limits.value.max_production_apps);

    async function reloadLimits() {
        const workspaceId = authStore.workspace?.id;
        if (!workspaceId) {
            usage.value = null;
            return;
        }
        try {
            const { data } = await MerchantAppService.getWorkspaceLimits(workspaceId);
            if (authStore.workspace?.id === workspaceId) usage.value = data;
        } catch {
            usage.value = null;
        }
    }

    watch(() => authStore.workspace?.id, reloadLimits, { immediate: true });

    return { limits, productionUsed, productionFull, reloadLimits };
}

/** Plages admises en production, en clair. */
export function rangeRule(minPrefix: number) {
    return minPrefix >= 32
        ? 'adresses IP uniques seulement, sans plage'
        : `plages de ${2 ** (32 - minPrefix)} adresses au maximum (/${minPrefix} en IPv4)`;
}

/** Même règle que le backend : une plage IPv6 ne compte pas plus d'adresses que la plage IPv4 admise. */
export function isRangeAllowed(entry: string, minPrefix: number) {
    const [address = '', prefix] = entry.split('/');
    if (prefix === undefined) return true;
    return address.includes(':') ? 128 - Number(prefix) <= 32 - minPrefix : Number(prefix) >= minPrefix;
}
