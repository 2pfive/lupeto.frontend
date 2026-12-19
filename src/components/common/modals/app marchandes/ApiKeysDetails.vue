<script setup lang="ts">
import SidePanel from '../../wizard/SidePanel.vue';
import ConfigRow from '../../appDetails/ConfigRow.vue';
import { type ApiKey } from '../../../../data/merchantAppDetails.ts';
import LucidIcon from '../../icon/LucidIcon.vue';
import { computed, ref } from 'vue';
import GeneratedSecretField from '../../forms/GeneratedSecretField.vue';
import useModalManager from '../../../../stores/useModalManager.ts';

const props = defineProps<{
    apiKey: ApiKey;
}>();

const modal=useModalManager()

const apikey = computed(() => props.apiKey ?? null);
console.log(apikey.value);

</script>

<template>
    <SidePanel title="Détails de la clé API" @close="modal.closeFormModal">
        <div class="flex flex-col gap-4">
            <ConfigRow label="Environnement">
                <span class="flex items-center gap-2">
                    <span class="text-main">{{ apiKey.environnement.toLowerCase() }}</span>
                    <LucidIcon name="BadgeCheck" :size="14" class="text-success" />
                </span>
            </ConfigRow>
            <ConfigRow label="Statut">
                <span class="flex items-center gap-2">
                    <span class="text-main">{{ apiKey.status.toLowerCase() }}</span>
                    <LucidIcon name="BadgeCheck" :size="14" class="text-success" />
                </span>
            </ConfigRow>
            <ConfigRow label="Créée le">
                <span class="flex items-center gap-2">
                    <span class="text-main">{{ apiKey.creeLe }}</span>
                </span>
            </ConfigRow>
            <ConfigRow label="Expire le">
                <span class="flex items-center gap-2">
                    <span class="text-main">{{ apiKey.expireLe ?? 'Jamais' }}</span>
                </span>
            </ConfigRow>
            <ConfigRow label="Dernière utilisation">
                <span class="flex items-center gap-2">
                    <span class="text-main">{{ apiKey.derniereUtilisation ?? 'Jamais' }}</span>
                </span>
            </ConfigRow>
            <GeneratedSecretField label="Clé publique (Public Key)" :value="apiKey.fullKey"></GeneratedSecretField>
        </div>
        <template #footer>
            <button  class="flex items-center justify-center
             w-full gap-1.5 text-xs font-semibold text-white bg-primary 
             rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 
             disabled:opacity-40 disabled:cursor-not-allowed">Révoquer la clé</button>
        </template>
    </SidePanel>
</template>
