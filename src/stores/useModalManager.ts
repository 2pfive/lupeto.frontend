import { defineStore } from 'pinia'
import { reactive, markRaw } from 'vue'
import type { Component } from 'vue'

interface ModalState {
  component: Component | null
  props: Record<string, any>
  isOpen: boolean
  /** false = ni Echap ni le clic sur l'overlay ne ferment la modale. */
  dismissible: boolean
}

export const useModalManager = defineStore('modalmanager', () => {
  const formModal = reactive<ModalState>({
    component: null,
    props: {},
    isOpen: false,
    dismissible: true
  })

  const dynamicModal = reactive<ModalState>({
    component: null,
    props: {},
    isOpen: false,
    dismissible: true
  })

  const openFormModal = (component: Component, props: Record<string, any> = {}) => {
    formModal.component = markRaw(component) 
    formModal.props = props
    formModal.isOpen = true
  }

  const closeFormModal = () => {
    formModal.isOpen = false
  }

  const openDynamicModal = (component: Component, props: Record<string, any> = {}) => {
    dynamicModal.component = markRaw(component)
    dynamicModal.props = props
    dynamicModal.dismissible = true
    dynamicModal.isOpen = true
  }

  /**
   * Permet a une modale dynamique de reprendre la main sur sa fermeture,
   * par exemple pour demander confirmation avant d'abandonner un formulaire.
   */
  const setDynamicDismissible = (value: boolean) => {
    dynamicModal.dismissible = value
  }

  const closeDynamicModal = () => {
    dynamicModal.isOpen = false
  }

  return {
    formModal,
    dynamicModal,
    openFormModal,
    closeFormModal,
    openDynamicModal,
    closeDynamicModal,
    setDynamicDismissible
  }
})

export default useModalManager
