import { defineStore } from 'pinia';
import { ref } from 'vue';
import { SecurityService, type SecurityOverview } from '../services/security';
import { errorMessage } from '../services/api/request';

export const useSecurityStore = defineStore('security', () => {
    const overview = ref<SecurityOverview | null>(null);
    const loading = ref(false);
    const error = ref('');

    async function load() {
        loading.value = true;
        error.value = '';
        try {
            overview.value = (await SecurityService.overview()).data;
        } catch (err) {
            error.value = errorMessage(err, 'Impossible de charger la sécurité du compte');
        } finally {
            loading.value = false;
        }
    }

    return { overview, loading, error, load };
});

export default useSecurityStore;
