<script setup lang="ts">
import SidebarComponent from '../../components/base/SidebarComponent.vue';
import NavbarComponent from '../../components/base/dashboard/NavbarComponent.vue';

</script>

<template>
    <div class="w-full h-screen flex">
        <SidebarComponent></SidebarComponent>
        <div class="w-full h-full flex flex-col">
            <NavbarComponent></NavbarComponent>
            <RouterView></RouterView>
        </div>
    </div>
</template>