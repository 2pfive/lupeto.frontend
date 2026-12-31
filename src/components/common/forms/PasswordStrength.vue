<template>
    <div v-if="strength" class="flex flex-col gap-1.5">
        <div class="flex items-center gap-1.5 text-[11px] font-semibold">
            <span class="text-light">Force du mot de passe :</span>
            <span :class="strength.textClass">{{ strength.label }}</span>
        </div>
        <div class="grid grid-cols-5 gap-1">
            <span v-for="i in 5" :key="i" class="h-1 rounded-full"
                :class="i <= strength.level ? strength.barClass : 'bg-[var(--color-border)]'"></span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { passwordStrength } from '../../../utils/password';

const props = defineProps<{ password: string }>()

const strength = computed(() => passwordStrength(props.password))
</script>
