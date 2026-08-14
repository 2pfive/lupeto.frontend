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
  if (session && !authUser.hasWorkspace && router.currentRoute.value.name !== 'workspace-config') {
    await router.replace({ name: 'workspace-config' })
  }
  console.log("utisateur",authUser.user);
  
})

</script>
