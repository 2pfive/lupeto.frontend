<template>
    <div ref="rootRef" class="relative inline-flex" data-no-row-click>
        <button ref="triggerRef" type="button" @click="toggle"
            class="text-light hover:text-main cursor-pointer p-1.5 rounded-xs hover:bg-[var(--color-surface-hover)] transition-colors">
            <LucidIcon name="MoreVertical" :size="16" />
        </button>

        <Teleport to="body">
            <div v-if="isOpen" ref="panelRef" :style="panelStyle" :class="{ invisible: !positioned }"
                class="fixed min-w-[190px] w-max bg-white border border-default rounded-xs shadow-popup overflow-hidden divide-y divide-[var(--color-border-light)] z-50">
                <button v-for="item in items" :key="item.label" type="button" @click="select(item)"
                    :disabled="item.disabled" :title="item.disabled ? (item.disabledReason ?? 'Action indisponible') : undefined"
                    class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold hover:bg-[var(--color-surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                    :class="[item.danger ? 'text-error' : 'text-main', item.disabled ? '' : 'cursor-pointer']">
                    <LucidIcon v-if="item.icon" :name="item.icon as any" :size="14" />
                    {{ item.label }}
                </button>
            </div>
        </Teleport>
    </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

export interface ActionMenuItem {
    label: string
    icon?: string
    danger?: boolean
    /** Action grisée et inactive (droit manquant, état incompatible…). */
    disabled?: boolean
    disabledReason?: string
    onSelect?: () => void
}

defineProps<{
    items: ActionMenuItem[]
}>()

const isOpen = ref(false)
const positioned = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({})

async function updatePosition() {
    if (!triggerRef.value || !panelRef.value) return
    const triggerRect = triggerRef.value.getBoundingClientRect()
    const panelHeight = panelRef.value.getBoundingClientRect().height
    const gap = 8
    const spaceBelow = window.innerHeight - triggerRect.bottom
    const openUpward = spaceBelow < panelHeight + gap && triggerRect.top > panelHeight + gap

    const style: Record<string, string> = {
        right: `${window.innerWidth - triggerRect.right}px`,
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
    if (isOpen.value) {
        isOpen.value = false
        return
    }
    positioned.value = false
    isOpen.value = true
    await nextTick()
    updatePosition()
}

function select(item: ActionMenuItem) {
    isOpen.value = false
    item.onSelect?.()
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

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
})
onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
    window.removeEventListener('scroll', close, true)
    window.removeEventListener('resize', close)
})
</script>
