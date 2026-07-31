<template>
  <main class="min-h-screen bg-background">
    <RouterView></RouterView>
    <!-- <ConstructionModal /> -->
     <GenericModal></GenericModal>
  </main>
</template>

<script setup lang="ts">
import GenericModal from './components/common/modals/GenericModal.vue';
</script>