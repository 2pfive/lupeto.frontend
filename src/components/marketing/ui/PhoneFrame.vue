<template>
    <div class="relative rounded-[30px] bg-[#16122e] p-[7px] mk-shadow" :style="{ width: `${width}px` }">
        <div class="relative overflow-hidden rounded-[24px] bg-white" :style="{ height: `${height}px` }">
            <div class="absolute top-[7px] left-1/2 z-20 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-[#16122e]" aria-hidden="true"></div>
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ width?: number, height?: number }>(), { width: 228, height: 452 })
</script>
