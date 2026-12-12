<template>
    <div class="flex flex-col gap-3 p-3 rounded-xs">
        <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
                <span class="text-xs font-bold text-main truncate">{{ apiKeyEnvLabel[apiKey.environnement] }}</span>
                <TagComponent :color="apiKeyStatusTheme[apiKey.status].color">{{ apiKeyStatusTheme[apiKey.status].label }}
                </TagComponent>
            </div>
            <ActionsMenu :items="menuItems" />
        </div>

        <div
            class="flex items-center justify-between gap-2 bg-[var(--color-background)] border border-default rounded-xs px-3 py-2">
            <span class="font-mono text-[11px] text-muted truncate">{{ revealed ? apiKey.fullKey : apiKey.maskedKey
            }}</span>
            <div class="flex items-center gap-1 shrink-0">
                <button type="button" @click="revealed = !revealed"
                    class="text-light hover:text-main p-1 rounded-xs cursor-pointer">
                    <LucidIcon :name="revealed ? 'EyeOff' : 'Eye'" :size="13" />
                </button>
                <button type="button" @click="copy" class="text-light hover:text-main p-1 rounded-xs cursor-pointer">
                    <LucidIcon :name="copied ? 'CircleCheck' : 'Copy'" :size="13"
                        :class="copied ? 'text-success' : ''" />
                </button>
            </div>
        </div>

        <div class="flex items-center justify-between gap-2 text-xs">
            <div class="flex flex-col gap-0.5">
                <span class="text-light text-[10px] font-medium">Créée le</span>
                <span class="text-main font-semibold">{{ apiKey.creeLe }}</span>
            </div>
            <div class="flex flex-col gap-0.5 items-end">
                <span class="text-light text-[10px] font-medium">Dernière utilisation</span>
                <span class="text-main font-semibold">{{ apiKey.derniereUtilisation }}</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import TagComponent from '../tags/TagComponent.vue';
import ActionsMenu, { type ActionMenuItem } from '../menu/ActionsMenu.vue';
import { apiKeyEnvLabel, apiKeyStatusTheme, type ApiKey } from '../../../data/merchantAppDetails';
import useAuthStore from '../../../stores/auth';

const auth = useAuthStore()

const props = defineProps<{
    apiKey: ApiKey
}>()

const emit = defineEmits<{
    revoke: [keyId: number | string]
}>()

const revealed = ref(false)
const copied = ref(false)

async function copy() {
    await navigator.clipboard?.writeText(revealed.value ? props.apiKey.fullKey : props.apiKey.maskedKey)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
}

const menuItems = computed<ActionMenuItem[]>(() => {
    const items: ActionMenuItem[] = [
        { label: 'Copier la clé', icon: 'Copy', onSelect: copy },
    ]
    if (props.apiKey.status !== 'revoked') {
        items.push({
            label: 'Révoquer la clé',
            icon: 'Trash2',
            danger: true,
            disabled: !auth.can('api_key:revoke'),
            disabledReason: "Vous n'êtes pas autorisé à effectuer cette opération",
            onSelect: () => emit('revoke', props.apiKey.id),
        })
    }
    return items
})
</script>
