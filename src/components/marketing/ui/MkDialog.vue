<template>
    <Teleport to="body">
        <Transition name="mk-dialog">
            <div v-if="open" class="mk-scope fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" @keydown.esc="$emit('close')">
                <div class="absolute inset-0 bg-[rgba(19,14,55,0.45)] backdrop-blur-[3px]" aria-hidden="true" @click="$emit('close')"></div>
                <div ref="panelRef" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1"
                    class="mk-dialog__panel relative max-h-[92dvh] w-full max-w-[760px] overflow-y-auto rounded-t-[12px] bg-white sm:rounded-[8px]">
                    <slot name="art" />
                    <div class="p-6 sm:p-10">
                        <h2 :id="titleId" class="mk-h3 pr-10">{{ title }}</h2>
                        <slot />
                    </div>
                    <button type="button" class="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-[4px] bg-white/90 text-[var(--mk-ink)] shadow-sm ring-1 ring-[var(--mk-border)] transition-colors hover:bg-[var(--mk-brand-50)]"
                        aria-label="Fermer" @click="$emit('close')">
                        <X :size="18" :stroke-width="1.8" />
                    </button>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps<{ open: boolean, title: string }>()
defineEmits<{ close: [] }>()

const titleId = `mk-dialog-${useId()}`
const panelRef = ref<HTMLElement | null>(null)
let returnFocus: HTMLElement | null = null

watch(() => props.open, async (isOpen) => {
    document.documentElement.style.overflow = isOpen ? 'hidden' : ''
    if (isOpen) {
        returnFocus = document.activeElement as HTMLElement | null
        await nextTick()
        panelRef.value?.focus()
    } else {
        returnFocus?.focus()
    }
})

onBeforeUnmount(() => {
    document.documentElement.style.overflow = ''
})
</script>

<style scoped>
.mk-dialog-enter-active,
.mk-dialog-leave-active {
    transition: opacity 250ms var(--mk-ease);
}

.mk-dialog-enter-active .mk-dialog__panel,
.mk-dialog-leave-active .mk-dialog__panel {
    transition: transform 350ms var(--mk-ease);
}

.mk-dialog-enter-from,
.mk-dialog-leave-to {
    opacity: 0;
}

.mk-dialog-enter-from .mk-dialog__panel,
.mk-dialog-leave-to .mk-dialog__panel {
    transform: translateY(24px) scale(0.98);
}

.mk-dialog__panel:focus {
    outline: none;
}
</style>
