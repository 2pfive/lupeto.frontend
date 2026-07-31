<template>
    <div class="flex flex-col gap-2">
        <div v-if="modelValue.length && variant === 'rows'" class="flex flex-col gap-2">
            <div v-for="(item, i) in modelValue" :key="i"
                class="flex items-center gap-2 px-3 py-2 rounded-xs border border-default bg-white">
                <LucidIcon name="Link" :size="13" class="text-light shrink-0" />
                <span class="flex-1 min-w-0 text-xs text-main truncate">{{ item }}</span>
                <button type="button" @click="remove(i)"
                    class="text-light hover:text-error p-0.5 rounded-xs cursor-pointer shrink-0">
                    <LucidIcon name="CircleX" :size="14" />
                </button>
            </div>
        </div>
        <div v-else-if="modelValue.length" class="flex flex-wrap items-center gap-2">
            <span v-for="(item, i) in modelValue" :key="i"
                class="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-main border border-default rounded-full pl-3 pr-1.5 py-1 bg-white">
                <span class="w-1.5 h-1.5 rounded-full bg-success shrink-0"></span>
                {{ item }}
                <button type="button" @click="remove(i)" class="text-light hover:text-error p-0.5 rounded-xs cursor-pointer">
                    <LucidIcon name="CircleX" :size="12" />
                </button>
            </span>
        </div>

        <form class="flex items-center gap-2" @submit.prevent="add">
            <div class="flex-1 min-w-0">
                <TextInput v-model="draft" :placeholder="placeholder" />
            </div>
            <button type="submit"
                class="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-primary border border-default rounded-xs px-3 py-2.5 hover:bg-[var(--color-primary-soft)] cursor-pointer transition-colors">
                <LucidIcon name="Plus" :size="13" /> Ajouter
            </button>
        </form>
        <span v-if="error" class="text-[11px] text-error">{{ error }}</span>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LucidIcon from '../icon/LucidIcon.vue';
import TextInput from './TextInput.vue';

const props = withDefaults(defineProps<{
    modelValue: string[]
    variant?: 'rows' | 'chips'
    placeholder?: string
    validate?: (value: string) => boolean
}>(), {
    variant: 'rows',
    placeholder: 'Ajouter...',
})

const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()

const draft = ref('')
const error = ref('')

function add() {
    const value = draft.value.trim()
    if (!value) return
    if (props.validate && !props.validate(value)) {
        error.value = 'Valeur invalide.'
        return
    }
    if (props.modelValue.includes(value)) {
        error.value = 'Déjà ajouté.'
        return
    }
    error.value = ''
    emit('update:modelValue', [...props.modelValue, value])
    draft.value = ''
}

function remove(index: number) {
    emit('update:modelValue', props.modelValue.filter((_, i) => i !== index))
}
</script>
