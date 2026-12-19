<template>
    <label class="flex items-center gap-2 px-3 py-2.5 rounded-xs border bg-white border-default focus-within:border-[var(--color-primary)] transition-colors">
        <LockKeyhole :size="14" class="text-light shrink-0" />
        <input :type="visible ? 'text' : 'password'" :value="modelValue" :placeholder="placeholder"
            :autocomplete="autocomplete"
            @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
            class="flex-1 min-w-0 text-xs text-main placeholder:text-light placeholder:text-xs outline-none bg-transparent" />
        <button type="button" @click="visible = !visible" :aria-label="visible ? 'Masquer' : 'Afficher'"
            class="text-light hover:text-main cursor-pointer shrink-0">
            <EyeOff v-if="visible" :size="14" />
            <Eye v-else :size="14" />
        </button>
    </label>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Eye, EyeOff, LockKeyhole } from 'lucide-vue-next';

withDefaults(defineProps<{
    modelValue: string
    placeholder?: string
    autocomplete?: string
}>(), {
    placeholder: '••••••••',
    autocomplete: 'current-password',
})

defineEmits<{ 'update:modelValue': [value: string] }>()

const visible = ref(false)
</script>
