<template>
    <div class="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/40">
        <div class="w-[min(420px,94vw)] bg-white rounded-xs shadow-popup flex flex-col overflow-hidden">
            <div class="flex items-start gap-3 p-5">
                <span class="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    :class="danger ? 'bg-error-soft text-error' : 'bg-[var(--color-primary-soft)] text-primary'">
                    <LucidIcon :name="danger ? 'AlertTriangle' : 'Info'" :size="18" />
                </span>
                <div class="flex flex-col gap-1.5 min-w-0">
                    <h3 class="text-sm font-extrabold text-main">{{ title }}</h3>
                    <p class="text-xs text-muted leading-relaxed">{{ message }}</p>
                    <slot />
                </div>
            </div>

            <div v-if="error"
                class="mx-5 mb-2 flex items-start gap-2 bg-error-soft text-error rounded-xs px-3 py-2.5 text-[11px] font-medium">
                <LucidIcon name="CircleX" :size="14" class="shrink-0 mt-0.5" />
                <span>{{ error }}</span>
            </div>

            <div class="flex items-center justify-end gap-2 px-5 py-4 border-t border-default">
                <ButtonOutline @click="emit('cancel')">{{ cancelLabel }}</ButtonOutline>
                <button type="button" :disabled="loading" @click="emit('confirm')"
                    class="flex items-center justify-center gap-1.5 min-w-28 text-xs font-semibold text-white rounded-xs px-4 py-2.5 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                    :class="danger ? 'bg-error' : 'bg-primary'">
                    <ThreeDotsBounceIcon v-if="loading" height="1.5em" />
                    <template v-else>{{ confirmLabel }}</template>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import ThreeDotsBounceIcon from '@iconify-vue/svg-spinners/3-dots-bounce';
import LucidIcon from '../icon/LucidIcon.vue';
import ButtonOutline from '../buttons/ButtonOutline.vue';

withDefaults(defineProps<{
    title: string
    message: string
    confirmLabel?: string
    cancelLabel?: string
    danger?: boolean
    loading?: boolean
    error?: string
}>(), {
    confirmLabel: 'Confirmer',
    cancelLabel: 'Annuler',
    danger: false,
    loading: false,
    error: '',
})

const emit = defineEmits<{
    confirm: []
    cancel: []
}>()
</script>
