<template>
    <div class="flex items-center gap-4">
        <label
            class="flex-1 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-default rounded-xs py-6 px-4 text-center cursor-pointer hover:border-[var(--color-primary)] transition-colors bg-[var(--color-background)]"
            @dragover.prevent @drop.prevent="onDrop">
            <span class="w-9 h-9 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center mb-1">
                <LucidIcon name="UploadCloud" :size="16" />
            </span>
            <span class="text-xs font-semibold text-main">Glissez-déposez votre logo ici</span>
            <span class="text-[11px] text-light">ou cliquez pour parcourir</span>
            <span class="text-[10px] text-light mt-1">Formats acceptés : PNG, JPG, SVG. Taille max : 2MB</span>
            <input type="file" accept="image/png,image/jpeg,image/svg+xml" class="hidden" @change="onFileChange" />
        </label>
        <div class="flex flex-col items-center gap-2 shrink-0">
            <span class="text-[10px] font-semibold text-light">Aperçu</span>
            <div class="w-16 h-16 rounded-xs border border-default bg-white flex items-center justify-center overflow-hidden">
                <img v-if="previewUrl" :src="previewUrl" class="w-full h-full object-cover" />
                <span v-else class="w-9 h-9 rounded-full bg-[var(--color-primary-soft)] text-primary flex items-center justify-center">
                    <LucidIcon name="UploadCloud" :size="16" />
                </span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';

defineProps<{
    modelValue: File | null
}>()

const emit = defineEmits<{ 'update:modelValue': [file: File | null] }>()

const previewUrl = ref<string | null>(null)

function setFile(file: File | null) {
    emit('update:modelValue', file)
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = file ? URL.createObjectURL(file) : null
}

function onFileChange(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0] ?? null
    setFile(file)
}

function onDrop(e: DragEvent) {
    const file = e.dataTransfer?.files?.[0] ?? null
    if (file) setFile(file)
}

onBeforeUnmount(() => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>
