<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import type { Category, CategoryDefinition } from '../../types'

defineProps<{
  position: { x: number; y: number }
  selectedCount: number
  categories: CategoryDefinition[]
  colors: Record<Category, string>
}>()

const emit = defineEmits<{
  apply: [id: Category]
}>()

const menuElement = useTemplateRef<HTMLElement>('menu')

function navigateMenu(event: KeyboardEvent) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  const items = [...(menuElement.value?.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]') ?? [])]
  if (!items.length) return
  event.preventDefault()
  const current = items.indexOf(document.activeElement as HTMLButtonElement)
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
  items[next]?.focus()
}

onMounted(() => menuElement.value?.querySelector<HTMLButtonElement>('button[role="menuitem"]')?.focus())
</script>

<template>
  <div
    ref="menu"
    class="context-menu"
    :style="{ left: `${position.x}px`, top: `${position.y}px`, maxHeight: `calc(100vh - ${position.y + 8}px)` }"
    role="menu"
    aria-label="Mark selected dates"
    @click.stop
    @contextmenu.prevent
    @keydown="navigateMenu"
  >
    <p>MARK {{ selectedCount }} {{ selectedCount === 1 ? 'DATE' : 'DATES' }} SELECTED</p>
    <p v-if="!categories.length">Add a tag in the sidebar first.</p>
    <button v-for="category in categories" :key="category.id" type="button" role="menuitem" @click="emit('apply', category.id)">
      <span class="color-dot" :style="{ backgroundColor: colors[category.id] }"></span>{{ category.label }}
    </button>
  </div>
</template>
