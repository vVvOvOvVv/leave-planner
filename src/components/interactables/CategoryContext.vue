<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import type { Category, CategoryDefinition } from '../../types'

const props = defineProps<{
  position: { x: number; y: number }
  selectedCount: number
  categories: CategoryDefinition[]
  colors: Record<Category, string>
  initialCategories: Category[]
}>()

const selectedCategories = ref<Category[]>([...props.initialCategories])
const emit = defineEmits<{
  toggle: [id: Category, enabled: boolean]
}>()

const menuElement = useTemplateRef<HTMLElement>('menu')

function toggleCategory(id: Category, event: Event) {
  const enabled = (event.target as HTMLInputElement).checked
  selectedCategories.value = enabled
    ? [...selectedCategories.value, id]
    : selectedCategories.value.filter(category => category !== id)
  emit('toggle', id, enabled)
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
    <p>Choose tags to add or remove.</p>
    <p v-if="!categories.length">Add a tag in the sidebar first.</p>
    <label v-for="category in categories" :key="category.id" class="context-menu-option">
      <input type="checkbox" :checked="selectedCategories.includes(category.id)" @change="toggleCategory(category.id, $event)">
      <span class="color-dot" :style="{ backgroundColor: colors[category.id] }"></span>
      <span>{{ category.label }}</span>
    </label>
  </div>
</template>
