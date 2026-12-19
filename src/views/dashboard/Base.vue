<script setup lang="ts">
import SidebarComponent from '../../components/base/SidebarComponent.vue';
import NavbarComponent from '../../components/base/dashboard/NavbarComponent.vue';

</script>

<template>
    <div class="w-full h-screen flex overflow-hidden">
        <SidebarComponent></SidebarComponent>
        <div class="relative w-full h-full min-h-0 flex flex-col overflow-hidden">
            <NavbarComponent></NavbarComponent>
            <RouterView></RouterView>
        </div>
    </div>
</template>