<template>
    <!-- Scène à taille fixe, mise à l'échelle de son conteneur (jamais agrandie) -->
    <div ref="rootRef" class="relative w-full" :class="clip ? 'overflow-hidden' : ''" :style="{ height: `${height * scale}px` }">
        <div class="absolute top-0" :style="innerStyle">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{ width: number, height: number, align?: 'left' | 'center' | 'right', clip?: boolean }>(),
    { align: 'left', clip: true })

const rootRef = ref<HTMLElement | null>(null)
const available = ref(props.width)
let observer: ResizeObserver | undefined

const scale = computed(() => Math.min(1, available.value / props.width))
const innerStyle = computed(() => {
    const free = Math.max(0, available.value - props.width * scale.value)
    const left = props.align === 'center' ? free / 2 : props.align === 'right' ? free : 0
    return {
        left: `${left}px`,
        width: `${props.width}px`,
        height: `${props.height}px`,
        transform: `scale(${scale.value})`,
        transformOrigin: 'top left',
    }
})

onMounted(() => {
    if (!rootRef.value) return
    available.value = rootRef.value.clientWidth
    observer = new ResizeObserver(([entry]) => (available.value = entry.contentRect.width))
    observer.observe(rootRef.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
