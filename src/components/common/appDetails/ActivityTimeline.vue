<template>
    <div ref="containerRef" class="relative flex flex-col gap-4">
        <div v-if="lineStyle" class="absolute w-px bg-[var(--color-border)]" :style="lineStyle"></div>

        <div v-for="group in groups" :key="group.label" class="flex flex-col gap-3">
            <span class="text-primary text-[11px] font-bold">{{ group.label }}</span>

            <div v-for="entry in group.entries" :key="entry.id" class="flex items-start gap-3">
                <div ref="dotRefs"
                    class="w-7 h-7 rounded-full bg-gradient-kpi flex items-center justify-center shrink-0 z-10">
                    <LucidIcon :name="entry.icon as any" :size="14" class="text-white" />
                </div>
                <div class="flex-1 flex flex-col gap-1 min-w-0 pb-0.5">
                    <div class="flex items-baseline justify-between gap-2">
                        <span class="text-xs font-bold text-main">{{ entry.title }}</span>
                        <span class="text-[10px] text-light font-semibold shrink-0">{{ entry.time }}</span>
                    </div>
                    <span class="text-[11px] text-light font-medium truncate">Par {{ entry.author }} ({{ entry.role
                        }})</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import type { ActivityEntry } from '../../../data/merchantAppDetails';

const props = defineProps<{
    entries: ActivityEntry[]
}>()

const groups = computed(() => {
    const result: { label: string; entries: ActivityEntry[] }[] = []
    for (const entry of props.entries) {
        const last = result[result.length - 1]
        if (last && last.label === entry.group) {
            last.entries.push(entry)
        } else {
            result.push({ label: entry.group, entries: [entry] })
        }
    }
    return result
})

const containerRef = ref<HTMLElement | null>(null)
const dotRefs = ref<HTMLElement[]>([])
const lineStyle = ref<Record<string, string> | null>(null)

async function updateLine() {
    await nextTick()
    if (!containerRef.value || dotRefs.value.length < 2) {
        lineStyle.value = null
        return
    }
    const containerRect = containerRef.value.getBoundingClientRect()
    const first = dotRefs.value[0].getBoundingClientRect()
    const last = dotRefs.value[dotRefs.value.length - 1].getBoundingClientRect()
    const firstCenterY = first.top + first.height / 2 - containerRect.top
    const lastCenterY = last.top + last.height / 2 - containerRect.top
    lineStyle.value = {
        left: `${first.left + first.width / 2 - containerRect.left}px`,
        top: `${firstCenterY}px`,
        height: `${lastCenterY - firstCenterY}px`,
    }
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
    updateLine()
    if (containerRef.value) {
        resizeObserver = new ResizeObserver(() => updateLine())
        resizeObserver.observe(containerRef.value)
    }
})

onBeforeUnmount(() => {
    resizeObserver?.disconnect()
})

watch(() => props.entries, updateLine)
</script>
