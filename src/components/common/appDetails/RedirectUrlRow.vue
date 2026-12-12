<template>
    <div class="flex items-center justify-between gap-2 py-2 text-xs">
        <div class="flex items-center gap-2 min-w-0">
            <LucidIcon name="CircleCheck" :size="14" class="text-success shrink-0" />
            <span class="text-main font-semibold truncate">{{ url.url }}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
            <TagComponent :color="theme.color">{{ theme.label }}</TagComponent>
            <ActionsMenu :items="menuItems" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import TagComponent from '../tags/TagComponent.vue';
import ActionsMenu, { type ActionMenuItem } from '../menu/ActionsMenu.vue';
import { redirectTypeTheme, type RedirectUrl } from '../../../data/merchantAppDetails';
import useAuthStore from '../../../stores/auth';

const props = defineProps<{
    url: RedirectUrl
}>()

const emit = defineEmits<{
    remove: []
}>()

const theme = computed(() => redirectTypeTheme[props.url.type])

const auth = useAuthStore()

const menuItems = computed<ActionMenuItem[]>(() => [
    { label: "Copier l'URL", icon: 'Copy', onSelect: () => { navigator.clipboard?.writeText(props.url.url) } },
    {
        label: 'Supprimer', icon: 'Trash2', danger: true,
        disabled: !auth.can('app:update'), disabledReason: "Vous n'êtes pas autorisé à effectuer cette opération",
        onSelect: () => emit('remove'),
    },
])
</script>
