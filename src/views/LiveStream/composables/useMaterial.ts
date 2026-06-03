import { nextTick } from 'vue'
import type { Material } from '@/components/MaterialSidebar.vue'
import { applyVirtualBackground, clearVirtualBackground } from './useVirtualBackground'
import { materialList, previewMaterial, selectedMaterial, materialPreviewVisible } from './state'

export const handleMaterialAdded = (material: Material) => {
  materialList.value.push(material)
}

export const handleMaterialDeleted = (id: string) => {
  const index = materialList.value.findIndex((m: Material) => m.id === id)
  if (index > -1) {
    const material = materialList.value[index]
    if (material) {
      if ('url' in material && 'file' in material && material.url && material.file) {
        URL.revokeObjectURL(material.url)
      }
      materialList.value.splice(index, 1)
      if (selectedMaterial.value?.id === id) {
        selectedMaterial.value = null
        clearVirtualBackground()
      }
    }
  }
}

export const handleMaterialPreview = (material: Material) => {
  previewMaterial.value = material
  nextTick(() => {
    materialPreviewVisible.value = true
  })
}

export const handleMaterialSelected = async (material: Material) => {
  selectedMaterial.value = material

  if (material.type === 'image' && 'url' in material && material.url) {
    await applyVirtualBackground(material)
  } else {
    clearVirtualBackground()
  }
}
