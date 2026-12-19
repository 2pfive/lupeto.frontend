<template>
    <div class="flex items-center justify-between gap-2 py-2 text-xs">
        <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-success shrink-0"></span>
            <span class="font-mono text-main font-semibold shrink-0">{{ ip.ip }}</span>
            <span class="text-light font-medium truncate">{{ ip.label }}</span>
        </div>
        <div class="flex items-center gap-1 shrink-0">
            <button v-can="'app:update'" type="button" @click="$emit('edit')" title="Modifier"
                class="text-light hover:text-primary p-1 rounded-xs cursor-pointer">
                <LucidIcon name="SquarePen" :size="14" />
            </button>
            <button v-can="'app:update'" type="button" @click="$emit('remove')" title="Retirer"
                class="text-light hover:text-error p-1 rounded-xs cursor-pointer">
                <LucidIcon name="Trash2" :size="14" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import LucidIcon from '../icon/LucidIcon.vue';
import type { WhitelistIp } from '../../../data/merchantAppDetails';

defineProps<{
    ip: WhitelistIp
}>()

defineEmits<{
    edit: []
    remove: []
}>()
</script>
