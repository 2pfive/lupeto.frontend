<template>
    <div class="group w-full flex items-start gap-3 px-3 py-3 rounded-xs transition-colors hover:bg-[var(--color-surface-hover)]">
        <button type="button" @click="$emit('open', item)"
            class="flex-1 min-w-0 flex items-start gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]">
            <span class="w-9 h-9 shrink-0 rounded-full flex items-center justify-center" :class="meta.tone">
                <component :is="meta.icon" :size="16" />
            </span>
            <span class="flex-1 min-w-0 flex flex-col gap-0.5">
                <span class="flex items-baseline justify-between gap-3">
                    <span class="text-xs text-main truncate" :class="item.read ? 'font-semibold' : 'font-extrabold'">{{ item.title }}</span>
                    <time :datetime="item.created_at" class="shrink-0 text-[11px] text-light">{{ timeAgo(item.created_at) }}</time>
                </span>
                <span class="text-xs text-muted leading-relaxed line-clamp-2">{{ item.message }}</span>
            </span>
        </button>
        <span v-if="!item.read" class="w-2 h-2 mt-2.5 rounded-full bg-primary shrink-0" aria-label="Non lue"></span>
        <button type="button" title="Supprimer la notification" aria-label="Supprimer la notification" @click="$emit('remove', item)"
            class="shrink-0 mt-1 p-1.5 rounded-xs text-light opacity-0 group-hover:opacity-100 hover:text-error hover:bg-error-soft transition-colors cursor-pointer focus-visible:opacity-100">
            <Trash2 :size="14" />
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Trash2 } from 'lucide-vue-next';
import { categoryMeta, timeAgo } from '../../utils/notifications';
import type { WorkspaceNotification } from '../../services/notifications';

const props = defineProps<{ item: WorkspaceNotification }>()
defineEmits<{ open: [item: WorkspaceNotification]; remove: [item: WorkspaceNotification] }>()

const meta = computed(() => categoryMeta(props.item.category))
</script>
