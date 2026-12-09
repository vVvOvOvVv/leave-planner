<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import type { Category, CategoryDefinition } from '../../types'

defineProps<{
  position: { x: number; y: number }
  selectedCount: number
  categories: CategoryDefinition[]
  colors: Record<Category, string>
}>()

const selectedCategories = ref<Category[]>([])
const emit = defineEmits<{
  apply: [ids: Category[]]
}>()

const menuElement = useTemplateRef<HTMLElement>('menu')

function applySelection() {
  if (selectedCategories.value.length) emit('apply', [...selectedCategories.value])
}

onMounted(() => menuElement.value?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus())
</script>

<template>
  <div
    ref="menu"
    class="context-menu"
    :style="{ left: `${position.x}px`, top: `${position.y}px`, maxHeight: `calc(100vh - ${position.y + 8}px)` }"
    role="dialog"
    aria-label="Mark selected dates"
    @click.stop
    @contextmenu.prevent
  >
    <p>MARK {{ selectedCount }} {{ selectedCount === 1 ? 'DATE' : 'DATES' }} SELECTED</p>
    <p>Choose one or more tags to add.</p>
    <p v-if="!categories.length">Add a tag in the sidebar first.</p>
    <label v-for="category in categories" :key="category.id" class="context-menu-option">
      <input v-model="selectedCategories" type="checkbox" :value="category.id">
      <span class="color-dot" :style="{ backgroundColor: colors[category.id] }"></span>
      <span>{{ category.label }}</span>
    </label>
    <button type="button" class="apply-button" :disabled="!selectedCategories.length" @click="applySelection">Apply tags</button>
  </div>
</template>
