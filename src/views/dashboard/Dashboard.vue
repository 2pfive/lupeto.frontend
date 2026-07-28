<script setup lang="ts">

import BlocksWaveIcon from '@iconify-vue/svg-spinners/blocks-wave';
import LucidIcon from '../../components/common/icon/LucidIcon.vue';
</script>

<template>

    <main class="p-5 w-full flex flex-col flex-1 min-h-0 overflow-y-auto">
        <!-- <BlocksWaveIcon width="5rem" /> -->
        <div class="flex items-center justify-between">
            <div class="flex flex-col gap-1">
                <h4 class="text-lg font-semibold text-default">Bonjour, Rigi ITOUA !</h4>
                <span class="text-light text-xs font-blod">Voici ce qui se passe aujourd'hui sur LupetoPay</span>
            </div>
            <div class="p-2 cursor-pointer flex text-xs justify-center gap-3 font-semibold items-center bg-white rounded-xs border border-[var(--color-border)]">
                <span>12 juin 2026 - 21 juillet-2026</span>
                <LucidIcon name="Calendar" class="text-light" :size="14"></LucidIcon>
            </div>
        </div>

    </main>
</template>