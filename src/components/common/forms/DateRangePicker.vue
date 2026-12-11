<template>
    <div ref="root" class="relative">
        <div class="flex items-center bg-white rounded-xs border transition-colors"
            :class="active ? 'border-[var(--color-primary)]' : 'border-default hover:border-[var(--color-primary)]'">
            <button type="button" @click="toggle" aria-haspopup="dialog" :aria-expanded="isOpen"
                class="flex items-center gap-2.5 pl-3 py-2 text-xs font-semibold cursor-pointer"
                :class="[active ? 'text-primary' : 'text-main', active ? 'pr-2' : 'pr-3']">
                <LucidIcon name="Calendar" :size="14" :class="active ? 'text-primary' : 'text-light'" />
                <span>{{ label }}</span>
                <LucidIcon v-if="!active" name="ChevronDown" :size="14" class="text-light" />
            </button>
            <button v-if="active" type="button" @click="reset" aria-label="Effacer le filtre de date"
                class="pr-3 pl-1 py-2 text-light hover:text-error cursor-pointer leading-none">
                <X :size="13" />
            </button>
        </div>

        <Transition name="pop">
            <div v-if="isOpen" role="dialog" aria-label="Filtrer par date"
                class="absolute right-0 top-full mt-2 z-40 w-[320px] bg-white border border-default rounded-sm shadow-popup p-3 flex flex-col gap-3">
                <ul class="grid grid-cols-2 gap-1.5">
                    <li v-for="preset in presets" :key="preset.label">
                        <button type="button" @click="choose(preset.range())"
                            class="w-full text-left text-xs font-semibold px-2.5 py-2 rounded-xs cursor-pointer transition-colors"
                            :class="isSame(preset.range()) ? 'bg-[var(--color-primary-soft)] text-primary' : 'text-main hover:bg-[var(--color-surface-hover)]'">
                            {{ preset.label }}
                        </button>
                    </li>
                </ul>

                <form class="flex flex-col gap-2 border-t border-default pt-3" @submit.prevent="applyCustom">
                    <span class="text-[10.5px] font-bold uppercase tracking-wider text-light">Période personnalisée</span>
                    <div class="grid grid-cols-2 gap-2">
                        <label class="flex flex-col gap-1">
                            <span class="text-[11px] text-muted">Du</span>
                            <input v-model="draftFrom" type="date" :max="draftTo || today"
                                class="text-xs text-main px-2.5 py-2 rounded-xs border border-default outline-none focus:border-[var(--color-primary)]" />
                        </label>
                        <label class="flex flex-col gap-1">
                            <span class="text-[11px] text-muted">Au</span>
                            <input v-model="draftTo" type="date" :min="draftFrom || undefined" :max="today"
                                class="text-xs text-main px-2.5 py-2 rounded-xs border border-default outline-none focus:border-[var(--color-primary)]" />
                        </label>
                    </div>
                    <button type="submit" :disabled="!draftFrom && !draftTo"
                        class="text-xs font-semibold text-white bg-primary rounded-xs px-3 py-2 cursor-pointer hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
                        Appliquer
                    </button>
                </form>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { X } from 'lucide-vue-next';
import LucidIcon from '../icon/LucidIcon.vue';
import { EMPTY_RANGE, formatRange, isEmptyRange, lastDays, thisMonth, toISODate, type DateRange } from '../../../utils/dateRange';

const model = defineModel<DateRange>({ default: () => ({ ...EMPTY_RANGE }) })

const root = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const draftFrom = ref('')
const draftTo = ref('')

const today = toISODate(new Date())
const active = computed(() => !isEmptyRange(model.value))
const label = computed(() => formatRange(model.value))

const presets = [
    { label: "Aujourd'hui", range: () => lastDays(1) },
    { label: '7 derniers jours', range: () => lastDays(7) },
    { label: '30 derniers jours', range: () => lastDays(30) },
    { label: '90 derniers jours', range: () => lastDays(90) },
    { label: 'Ce mois-ci', range: thisMonth },
    { label: 'Toutes les dates', range: () => ({ ...EMPTY_RANGE }) },
]

const isSame = (range: DateRange) => range.from === model.value.from && range.to === model.value.to

function toggle() {
    isOpen.value = !isOpen.value
    if (isOpen.value) {
        draftFrom.value = model.value.from ?? ''
        draftTo.value = model.value.to ?? ''
    }
}

function choose(range: DateRange) {
    model.value = range
    isOpen.value = false
}

function applyCustom() {
    const from = draftFrom.value || null
    const to = draftTo.value || null
    // bornes inversées : on les remet dans l'ordre plutôt que d'afficher une plage vide
    choose(from && to && from > to ? { from: to, to: from } : { from, to })
}

const reset = () => choose({ ...EMPTY_RANGE })

const onPointerDown = (event: PointerEvent) => {
    if (isOpen.value && !root.value?.contains(event.target as Node)) isOpen.value = false
}
const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') isOpen.value = false
}
onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.pop-enter-active,
.pop-leave-active {
    transition: opacity 0.15s ease, transform 0.15s ease;
    transform-origin: top right;
}

.pop-enter-from,
.pop-leave-to {
    opacity: 0;
    transform: translateY(-4px);
}
</style>
