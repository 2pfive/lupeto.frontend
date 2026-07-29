<template>
    <div ref="rootRef" class="relative inline-flex">
        <button type="button" @click="isOpen = !isOpen"
            class="flex items-center gap-2 text-xs font-semibold text-muted border border-default rounded-xs pl-3 pr-2.5 py-2 bg-white cursor-pointer hover:border-[var(--color-primary)] transition-colors">
            <span class="whitespace-nowrap" :class="{ 'text-main': selectedLabel }">{{ selectedLabel || placeholder }}</span>
            <LucidIcon name="ChevronDown" :size="12" class="text-light shrink-0 transition-transform duration-150"
                :class="{ 'rotate-180': isOpen }" />
        </button>

        <div v-if="isOpen"
            class="absolute top-full mt-2 left-0 min-w-full w-max bg-white border border-default rounded-xs shadow-popup overflow-hidden divide-y divide-[var(--color-border-light)] z-20">
            <button v-if="placeholder" type="button" @click="select('')"
                class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs cursor-pointer hover:bg-[var(--color-surface-hover)]"
                :class="modelValue ? 'text-muted' : 'text-primary font-semibold'">
                {{ placeholder }}
            </button>
            <button v-for="opt in normalizedOptions" :key="opt.value" type="button" @click="select(opt.value)"
                class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs whitespace-nowrap cursor-pointer hover:bg-[var(--color-surface-hover)]"
                :class="modelValue === opt.value ? 'text-primary font-semibold' : 'text-main'">
                {{ opt.label }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

type FilterOption = string | { label: string; value: string }

const props = defineProps<{
    modelValue?: string
    options: FilterOption[]
    placeholder?: string
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()

const isOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const normalizedOptions = computed(() =>
    props.options.map(opt => typeof opt === 'string' ? { label: opt, value: opt } : opt)
)

const selectedLabel = computed(() =>
    normalizedOptions.value.find(opt => opt.value === props.modelValue)?.label ?? ''
)

function select(value: string) {
    emit('update:modelValue', value)
    isOpen.value = false
}

function handleClickOutside(event: MouseEvent) {
    if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
        isOpen.value = false
    }
}

onMounted(() => document.addEventListener('click', handleClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside))
</script>
