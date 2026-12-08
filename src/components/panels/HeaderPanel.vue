<script setup lang="ts">
import ThemeToggle from '../interactables/ThemeToggle.vue'
import type { Theme } from '../../types'

const props = defineProps<{
  theme: Theme
}>()

const emit = defineEmits<{
  'update:theme': [value: Theme]
}>()
</script>

<template>
    <header class="header">
      <a class="brand" href="#" aria-label="Leave planner home">LEAVE<span>.</span>PLANNER</a>
      <ThemeToggle :theme="theme" @toggle="emit('update:theme', props.theme === 'light' ? 'dark' : 'light')" />
    </header>
</template>