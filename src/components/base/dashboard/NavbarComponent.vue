<script setup lang="ts">
import { computed } from 'vue';
import NotificationBell from '../../notifications/NotificationBell.vue';
import GlobalSearch from './GlobalSearch.vue';
import UserAvatar from '../../common/avatar/UserAvatar.vue';
import useAuthStore from '../../../stores/auth.ts';
import { roleLabel } from '../../../utils/roles';
import LucidIcon from '../../common/icon/LucidIcon.vue';

const authStore = useAuthStore()

const username = computed(() => `${authStore.user?.firstname ?? 'Inconnu'} ${authStore.user?.lastname ?? ''}`)
const role = computed(() => roleLabel(authStore.roles[0]))
</script>

<template>
    <nav class="w-full flex items-center justify-between p-5 py-4 bg-white border-b-2 border-default">

        <GlobalSearch />
        <div class="flex items-center gap-5">
            <NotificationBell />

            <div class="flex items-center gap-2">
                <UserAvatar :src="authStore.user?.avatar" :firstname="authStore.user?.firstname"
                    :lastname="authStore.user?.lastname" :size="40" />
                <div class="flex flex-col text-xs text-light justify-center">
                    <span class="text-black font-semibold">{{ username }}</span>
                    <span>{{ role }}</span>
                </div>
                <LucidIcon name="ChevronDown" :size="14"></LucidIcon>
            </div>
        </div>
    </nav>
</template>