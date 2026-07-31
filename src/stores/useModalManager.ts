import { defineStore } from 'pinia'
import { reactive, markRaw } from 'vue'
import type { Component } from 'vue'

interface ModalState {
  component: Component | null
  props: Record<string, any>
  isOpen: boolean
}

export const useModalManager = defineStore('modalmanager', () => {
  const formModal = reactive<ModalState>({
    component: null,
    props: {},
    isOpen: false
  })

  const dynamicModal = reactive<ModalState>({
    component: null,
    props: {},
    isOpen: false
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
    dynamicModal.isOpen = true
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
    closeDynamicModal
  }
})

export default useModalManager
