<template>
    <div class="inline-flex">
        <button ref="triggerRef" type="button" @click="toggle" aria-haspopup="listbox" :aria-expanded="isOpen" :aria-label="ariaLabel"
            class="flex items-center gap-2 text-xs font-semibold text-muted border rounded-xs pl-3 pr-2.5 py-2 bg-white cursor-pointer transition-colors"
            :class="isOpen ? 'border-[var(--color-primary)]' : 'border-default hover:border-[var(--color-primary)]'">
            <span class="whitespace-nowrap" :class="{ 'text-main': selectedLabel }">{{ selectedLabel || placeholder }}</span>
            <LucidIcon name="ChevronDown" :size="12" class="text-light shrink-0 transition-transform duration-150"
                :class="{ 'rotate-180': isOpen }" />
        </button>

        <Teleport to="body">
            <div v-if="isOpen" ref="panelRef" role="listbox" :aria-label="ariaLabel" :style="style" :class="{ invisible: !positioned }"
                class="fixed w-max max-w-[min(360px,calc(100vw-16px))] bg-white border border-default rounded-xs shadow-popup overflow-y-auto divide-y divide-[var(--color-border-light)] z-[600]">
                <button v-if="placeholder" type="button" role="option" :aria-selected="!modelValue" @click="select('')"
                    class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs cursor-pointer hover:bg-[var(--color-surface-hover)]"
                    :class="modelValue ? 'text-muted' : 'text-primary font-semibold'">
                    {{ placeholder }}
                </button>
                <button v-for="opt in normalizedOptions" :key="opt.value" type="button" role="option" :aria-selected="modelValue === opt.value"
                    @click="select(opt.value)"
                    class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs whitespace-nowrap cursor-pointer hover:bg-[var(--color-surface-hover)]"
                    :class="modelValue === opt.value ? 'text-primary font-semibold' : 'text-main'">
                    {{ opt.label }}
                </button>
            </div>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import { useAnchoredPanel } from '../../../composables/useAnchoredPanel';

type FilterOption = string | { label: string; value: string }

const props = defineProps<{
    modelValue?: string
    options: FilterOption[]
    placeholder?: string
    ariaLabel?: string
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string]
}>()

const { triggerRef, panelRef, isOpen, positioned, style, toggle, close } = useAnchoredPanel({ matchWidth: true })
// triggerRef et panelRef sont liées dans le template (ref="…") : le script ne les lit pas
void [triggerRef, panelRef]

const normalizedOptions = computed(() =>
    props.options.map(opt => typeof opt === 'string' ? { label: opt, value: opt } : opt)
)

const selectedLabel = computed(() =>
    normalizedOptions.value.find(opt => opt.value === props.modelValue)?.label ?? ''
)

function select(value: string) {
    emit('update:modelValue', value)
    close()
}
</script>
