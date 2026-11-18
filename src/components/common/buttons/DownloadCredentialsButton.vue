<template>
    <button type="button" @click="download" :disabled="!ready"
        class="flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-primary border border-default rounded-xs px-4 py-2.5 bg-black/2 hover:bg-black/4 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
        <LucidIcon :name="downloaded ? 'CircleCheck' : 'Download'" :size="14"
            :class="downloaded ? 'text-success' : ''" />
        {{ downloaded ? 'Fichier téléchargé' : label }}
    </button>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import { downloadCredentials, type ApiKeyCredentials } from '../../../utils/credentials';

const props = withDefaults(defineProps<{
    credentials: ApiKeyCredentials
    label?: string
}>(), {
    label: 'Télécharger les identifiants (.txt)',
})

const downloaded = ref(false)

const ready = computed(() => !!props.credentials.publicKey && !!props.credentials.secretKey)

function download() {
    if (!ready.value) return
    downloadCredentials(props.credentials)
    downloaded.value = true
    setTimeout(() => downloaded.value = false, 2500)
}
</script>
