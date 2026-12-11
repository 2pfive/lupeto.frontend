<script setup lang="ts">
import { computed } from 'vue';
import useAuthStore from '../../../stores/auth.ts';
import { roleLabel } from '../../../utils/roles';
import LucidIcon from '../../common/icon/LucidIcon.vue';

const authStore = useAuthStore()

const username = computed(() => `${authStore.user?.firstname ?? 'Inconnu'} ${authStore.user?.lastname ?? ''}`)
const role = computed(() => roleLabel(authStore.roles[0]))
</script>

<template>
    <nav class="w-full flex items-center justify-between p-5 py-4 bg-white border-b-2 border-default">

        <label
            class="flex items-center gap-2 w-64 px-3 py-1.5 rounded-xs border border-[var(--color-border)] text-light focus-within:border-[var(--color-primary)] transition-colors">
            <LucidIcon name="Search" :size="14" class="shrink-0"></LucidIcon>
            <input type="text" placeholder="Rechercher..."
                class="flex-1 min-w-0 text-sm text-main placeholder:text-light placeholder:text-xs outline-none">
            <kbd
                class="shrink-0 text-[9px] font-semibold flex items-center text-light border border-default rounded-xs px-1.5 py-0.5 leading-none">
                ⌘K
            </kbd>
        </label>
        <div class="flex items-center gap-5">
            <div class="relative flex items-center text-light">
                <LucidIcon name="Bell"></LucidIcon>
                <span class="block w-2 z-2 h-2 rounded-full bg-red-400 absolute left-2.5 -top-0.5"></span>
            </div>

            <div class="flex items-center gap-2">
                <div class="w-10 h-10 rounded-full"><img src="/rigi.jpg"
                        class="w-full h-full rounded-full object-cover " alt=""></div>
                <div class="flex flex-col text-xs text-light justify-center">
                    <span class="text-black font-semibold">{{ username }}</span>
                    <span>{{ role }}</span>
                </div>
                <LucidIcon name="ChevronDown" :size="14"></LucidIcon>
            </div>
        </div>
    </nav>
</template>