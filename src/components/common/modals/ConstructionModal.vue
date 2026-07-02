<template>
    <Transition name="fade">
        <div v-if="modalStore.isOpen" class="fixed inset-0 z-100 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-xs">
            <!-- Modal Card -->
            <div class="relative w-full max-w-md bg-background rounded-3xl p-8 text-center shadow-2xl border border-gold/20 animate-reveal-up">
                <!-- Close Button -->
                <button @click="modalStore.close" class="absolute top-4 right-4 p-2 text-muted hover:text-primary transition-colors rounded-full hover:bg-surface-alt/50 cursor-pointer">
                    <X class="w-5 h-5" />
                </button>

                <!-- Icon -->
                <div class="mx-auto w-16 h-16 bg-gold/10 rounded-full flex items-center justify-center text-gold mb-6 animate-bounce">
                    <Hammer class="w-8 h-8" />
                </div>

                <!-- Content -->
                <h3 class="text-primary font-bold text-xl mb-3">
                    Site en construction
                </h3>
                <p class="text-muted text-xs leading-relaxed mb-6">
                    {{ modalStore.message }}
                </p>

                <!-- Action Button -->
                <button @click="modalStore.close" class="w-full bg-primary hover:bg-primary-light text-white font-bold py-3 px-6 rounded-xl transition-all duration-200 cursor-pointer">
                    Compris, merci !
                </button>
            </div>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { useModalStore } from '../../../stores/modal';
import { X, Hammer } from 'lucide-vue-next';

const modalStore = useModalStore();
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>