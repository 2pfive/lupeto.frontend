<template>
    <div ref="rootRef" class="relative w-full">
        <button ref="triggerRef" type="button" @click="toggle" :disabled="disabled"
            class="w-full flex items-center gap-2 px-3 py-2.5 rounded-xs border text-left transition-colors"
            :class="disabled ? 'bg-[var(--color-background)] border-default cursor-not-allowed' : (isOpen ? 'bg-white border-[var(--color-primary)]' : 'bg-white border-default hover:border-[var(--color-primary)] cursor-pointer')">
            <LucidIcon v-if="icon" :name="icon as any" :size="14" class="text-light shrink-0" />
            <span class="flex-1 min-w-0 flex items-center gap-2 text-xs" :class="selectedOption ? 'text-main' : 'text-light'">
                <slot v-if="selectedOption" name="option" :option="selectedOption">
                    <span class="truncate">{{ selectedOption.label }}</span>
                </slot>
                <span v-else class="truncate">{{ placeholder }}</span>
            </span>
            <LucidIcon name="ChevronDown" :size="13" class="text-light shrink-0 transition-transform duration-150"
                :class="{ 'rotate-180': isOpen }" />
        </button>

        <Teleport to="body">
            <div v-if="isOpen" ref="panelRef" :style="panelStyle" :class="{ invisible: !positioned }"
                class="fixed bg-white border border-default rounded-xs shadow-popup overflow-hidden z-[600]">
                <div class="max-h-64 overflow-y-auto scrollbar-thin-primary py-1">
                    <button v-for="opt in options" :key="opt.value" type="button" @click="select(opt.value)"
                        class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs cursor-pointer transition-colors"
                        :class="modelValue === opt.value ? 'text-primary font-semibold bg-[var(--color-primary-soft)]' : 'text-main hover:bg-[var(--color-surface-hover)]'">
                        <span class="flex-1 min-w-0 flex items-center gap-2">
                            <slot name="option" :option="opt">
                                <span class="truncate">{{ opt.label }}</span>
                            </slot>
                        </span>
                        <LucidIcon v-if="modelValue === opt.value" name="Check" :size="13" class="shrink-0" />
                    </button>
                    <div v-if="!options.length" class="px-3 py-2.5 text-xs text-light text-center">Aucune option</div>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<script setup lang="ts" generic="T extends { label: string; value: string }">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

const props = withDefaults(defineProps<{
    modelValue: string
    options: T[]
    icon?: string
    placeholder?: string
    disabled?: boolean
}>(), {
    placeholder: 'Sélectionner...',
    disabled: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const isOpen = ref(false)
const positioned = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

const selectedOption = computed(() => props.options.find(o => o.value === props.modelValue))

async function updatePosition() {
    if (!triggerRef.value || !panelRef.value) return
    const triggerRect = triggerRef.value.getBoundingClientRect()
    const panelHeight = panelRef.value.getBoundingClientRect().height
    const gap = 4
    const spaceBelow = window.innerHeight - triggerRect.bottom
    const openUpward = spaceBelow < panelHeight + gap && triggerRect.top > panelHeight + gap

    const style: Record<string, string> = {
        left: `${triggerRect.left}px`,
        width: `${triggerRect.width}px`,
    }
    if (openUpward) {
        style.bottom = `${window.innerHeight - triggerRect.top + gap}px`
    } else {
        style.top = `${triggerRect.bottom + gap}px`
    }
    panelStyle.value = style
    positioned.value = true
}

async function toggle() {
    if (props.disabled) return
    if (isOpen.value) {
        isOpen.value = false
        return
    }
    positioned.value = false
    isOpen.value = true
    await nextTick()
    updatePosition()
}

function select(value: string) {
    emit('update:modelValue', value)
    isOpen.value = false
}

function close() {
    isOpen.value = false
}

function handleClickOutside(event: MouseEvent) {
    const target = event.target as Node
    if (rootRef.value?.contains(target)) return
    if (panelRef.value?.contains(target)) return
    isOpen.value = false
}

// Les événements "scroll" ne remontent pas (bubble), mais un écouteur en phase de
// capture sur window les intercepte tout de même quelle que soit leur origine : sans
// ce filtre, scroller la liste déroulante elle-même refermait le menu instantanément.
function handleScroll(event: Event) {
    const target = event.target as Node
    if (panelRef.value?.contains(target)) return
    close()
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', close)
})
onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
    window.removeEventListener('scroll', handleScroll, true)
    window.removeEventListener('resize', close)
})
</script>
