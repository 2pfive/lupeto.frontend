<template>
  <main class="min-h-screen bg-background">
    <RouterView></RouterView>
    <!-- <ConstructionModal /> -->
    <GenericModal></GenericModal>
  </main>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import GenericModal from './components/common/modals/GenericModal.vue';
import useAuthStore from './stores/auth.ts';

const authUser = useAuthStore()
const router = useRouter()

onMounted(async () => {
  const session = await authUser.fetchCurrentUser()
  await router.isReady()
  const current = router.currentRoute.value
  const requiresAuth = current.matched.some((r) => r.meta.requiresAuth)

  // Les pages publiques (ex: acceptation d'invitation) ne sont pas concernées.
  if (session && requiresAuth && !authUser.hasWorkspace && !authUser.user?.is_temporary_password
    && current.name !== 'workspace-config') {
    await router.replace({ name: 'workspace-config' })
  }
})

</script>
