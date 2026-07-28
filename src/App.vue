<template>
  <main class="min-h-screen bg-background">
    <RouterView></RouterView>
    <!-- <ConstructionModal /> -->
  </main>
</template>

<script setup lang="ts">
import ConstructionModal from './components/common/modals/ConstructionModal.vue';
</script>