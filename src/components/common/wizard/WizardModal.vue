<template>
    <div class="bg-white rounded-xs shadow-popup w-[min(880px,94vw)] h-[min(680px,88vh)] flex flex-col my-8 overflow-hidden">
        <div class="flex items-start justify-between gap-4 px-6 py-5 border-b border-default shrink-0">
            <div class="min-w-0">
                <h2 class="text-sm font-extrabold text-main truncate">{{ title }}</h2>
                <p v-if="subtitle" class="text-xs text-light mt-1">{{ subtitle }}</p>
            </div>
            <button type="button" @click="$emit('close')"
                class="shrink-0 text-light hover:text-main p-1.5 rounded-xs hover:bg-[var(--color-surface-hover)] cursor-pointer">
                <LucidIcon name="X" :size="18" />
            </button>
        </div>

        <div class="flex flex-1 min-h-0">
            <nav ref="navRef" class="relative w-52 shrink-0 border-r border-default p-3 flex flex-col gap-1 overflow-y-auto scrollbar-thin-primary">
                <div v-for="segment in visibleSegments" :key="segment.key" class="absolute w-px bg-primary pointer-events-none"
                    :style="{ left: segment.left + 'px', top: segment.top + 'px', height: segment.height + 'px' }">
                </div>
                <button v-for="(step, i) in steps" :key="step.key" type="button" :disabled="!isReachable(i)"
                    @click="go(i)"
                    class="flex items-center gap-2.5 px-3 py-2.5 rounded-xs text-left text-xs font-semibold transition-colors"
                    :class="navClass(i)">
                    <span ref="badgeRefs" class="relative z-10 w-5 h-5 rounded-full flex items-center justify-center shrink-0" :class="badgeClass(i)">
                        <LucidIcon v-if="i < currentIndex" name="Check" :size="12" />
                        <LucidIcon v-else :name="step.icon as any" :size="12" />
                    </span>
                    <span class="truncate">{{ step.label }}</span>
                </button>
            </nav>

            <div class="flex-1 min-w-0 overflow-y-auto p-6 scrollbar-thin-primary">
                <div class="mb-5">
                    <h3 class="text-sm font-bold text-primary">{{ steps[currentIndex].label }}</h3>
                    <p v-if="steps[currentIndex].description" class="text-[0.7rem] text-main mt-0.5">{{ steps[currentIndex].description }}</p>
                </div>
                <slot :name="steps[currentIndex].key" :step="steps[currentIndex]" :index="currentIndex" />
            </div>
        </div>

        <div class="flex items-center justify-between gap-3 px-6 py-4 border-t border-default shrink-0">
            <ButtonOutline type="button" @click="$emit('close')">Annuler</ButtonOutline>
            <div class="flex items-center gap-2">
                <button v-if="currentIndex > 0" type="button" @click="prev"
                    class="flex items-center gap-1.5 text-xs font-semibold text-muted border border-default rounded-xs px-4 py-2.5 hover:bg-[var(--color-surface-hover)] cursor-pointer transition-colors">
                    <LucidIcon name="ChevronLeft" :size="14" /> Précédent
                </button>
                <button type="button" :disabled="nextDisabled" @click="isLast ? $emit('submit') : next()"
                    class="flex items-center gap-1.5 text-xs font-semibold text-white bg-primary rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                    {{ isLast ? finishLabel : 'Suivant' }}
                    <LucidIcon :name="isLast ? 'Check' : 'ChevronRight'" :size="14" />
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import ButtonOutline from '../buttons/ButtonOutline.vue';

export interface WizardStep {
    key: string
    label: string
    icon: string
    description?: string
}

const props = withDefaults(defineProps<{
    title: string
    subtitle?: string
    steps: WizardStep[]
    currentKey?: string
    nextDisabled?: boolean
    finishLabel?: string
}>(), {
    nextDisabled: false,
    finishLabel: "Créer l'application",
})

const emit = defineEmits<{
    close: []
    submit: []
    'update:currentKey': [key: string]
}>()

const currentIndex = computed(() => {
    const i = props.steps.findIndex(s => s.key === props.currentKey)
    return i === -1 ? 0 : i
})

const maxReachedIndex = ref(currentIndex.value)
watch(currentIndex, (i) => { if (i > maxReachedIndex.value) maxReachedIndex.value = i })

const isLast = computed(() => currentIndex.value === props.steps.length - 1)

function isReachable(i: number) {
    return i <= maxReachedIndex.value
}

function go(i: number) {
    if (isReachable(i)) emit('update:currentKey', props.steps[i].key)
}

function next() {
    if (!props.nextDisabled && currentIndex.value < props.steps.length - 1) {
        emit('update:currentKey', props.steps[currentIndex.value + 1].key)
    }
}

function prev() {
    if (currentIndex.value > 0) emit('update:currentKey', props.steps[currentIndex.value - 1].key)
}

function navClass(i: number) {
    if (i === currentIndex.value) return 'bg-[var(--color-primary-soft)] text-primary'
    if (isReachable(i)) return 'text-main hover:bg-[var(--color-surface-hover)] cursor-pointer'
    return 'text-light cursor-not-allowed opacity-60'
}

function badgeClass(i: number) {
    if (i < currentIndex.value) return 'bg-success text-white'
    if (i === currentIndex.value) return 'bg-primary text-white'
    return 'bg-[var(--color-border-light)] text-main'
}

interface StepSegment {
    key: string
    left: number
    top: number
    height: number
    active: boolean
}

const navRef = ref<HTMLElement | null>(null)
const badgeRefs = ref<HTMLElement[]>([])
const segments = ref<StepSegment[]>([])
const visibleSegments = computed(() => segments.value.filter(s => s.active))

async function updateSegments() {
    await nextTick()
    if (!navRef.value || badgeRefs.value.length < 2) {
        segments.value = []
        return
    }
    const navRect = navRef.value.getBoundingClientRect()
    const result: StepSegment[] = []
    for (let i = 0; i < badgeRefs.value.length - 1; i++) {
        const current = badgeRefs.value[i].getBoundingClientRect()
        const nextBadge = badgeRefs.value[i + 1].getBoundingClientRect()
        const top = current.bottom - navRect.top
        const bottom = nextBadge.top - navRect.top
        result.push({
            key: props.steps[i].key,
            left: current.left + current.width / 2 - navRect.left,
            top,
            height: Math.max(0, bottom - top),
            active: i < currentIndex.value,
        })
    }
    segments.value = result
}

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
    updateSegments()
    if (navRef.value) {
        resizeObserver = new ResizeObserver(() => updateSegments())
        resizeObserver.observe(navRef.value)
    }
})

onBeforeUnmount(() => {
    resizeObserver?.disconnect()
})

watch(() => [props.steps, currentIndex.value], updateSegments)
</script>
