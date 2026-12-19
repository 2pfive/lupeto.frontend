<template>
  <Teleport to="body">
    <dialog v-if="hasAnyModalOpen" class="modal-overlay " @click.self="closeAll" open>

      <!-- Container Dynamic Modal -->

      <component v-if="modalStore.dynamicModal?.isOpen" :is="modalStore.dynamicModal.component"
        v-bind="modalStore.dynamicModal.props" />

      <!-- Container Form Modal (side panel) -->

      <Transition name="side-panel" appear>
        <div v-if="modalStore.formModal?.isOpen" class="side-panel-container">
          <component :is="modalStore.formModal.component" v-bind="modalStore.formModal.props" />
        </div>
      </Transition>

    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import useModalManager from '../../../stores/useModalManager'

const modalStore = useModalManager()

// Vérifie que l'un ou l'autre est ouvert
const hasAnyModalOpen = computed(() =>
  (modalStore.formModal?.isOpen ?? false) || (modalStore.dynamicModal?.isOpen ?? false)
)

onMounted(() => {
  document.addEventListener('keydown', (e) => {
    console.log('event code', e.code);
    if (e.code == "Escape") {
      closeAll()
    }

  })
})

onUnmounted(()=>{
  document.removeEventListener('keydown',closeAll)
})

// Echap et clic sur l'overlay : une modale verrouillee gere sa propre sortie.
const closeAll = () => {
  if (modalStore.formModal?.isOpen && modalStore.formModal.dismissible !== false) {
    modalStore.closeFormModal?.()
  }
  if (modalStore.dynamicModal?.isOpen && modalStore.dynamicModal.dismissible !== false) {
    modalStore.closeDynamicModal?.()
  }
}

</script>

<style scoped>
.modal-overlay {

  position: fixed;
  inset: 0;
  z-index: 500 !important;
  background: rgba(0, 0, 0, 0.427);
  border: none;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
  user-select: text;
}

/* Style scrollbar pour Webkit (Chrome, Edge, Safari) */
.modal-overlay::-webkit-scrollbar {
  width: 6px;
  /* largeur de la scrollbar */
}

.modal-overlay::-webkit-scrollbar-track {
  background: #1f1f1f50;
  border-radius: 4px;
}

.modal-overlay::-webkit-scrollbar-thumb {
  background-color: #555;
  /* couleur du pouce */
  border-radius: 4px;
  border: 2px solid #1f1f1f;
  /* espacement autour du pouce */
}

/* Scrollbar pour Firefox */
.modal-overlay {
  scrollbar-width: thin;
  /* thin, auto, none */
  scrollbar-color: #555 #1f1f1f;
  /* pouce | piste */
}

.side-panel-container {
  position: fixed;
  top: 0;
  right: 0;
  height: 100vh;
  width: 420px;
  max-width: 92vw;
  box-shadow: -12px 0 30px rgba(3, 6, 26, 0.12);
}

.side-panel-enter-active,
.side-panel-leave-active {
  transition: transform 0.25s ease;
}

.side-panel-enter-from,
.side-panel-leave-to {
  transform: translateX(100%);
}
</style>
