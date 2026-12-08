<script setup lang="ts">
import sunIcon from '../../assets/icons/sun.svg'
import moonIcon from '../../assets/icons/moon.svg'
import type { Theme } from '../../types'

defineProps<{ theme: Theme }>()
const emit = defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    role="switch"
    :aria-label="`Color theme: ${theme}`"
    :aria-checked="theme === 'dark'"
    @click="emit('toggle')"
  >
    <span class="theme-toggle-option" :class="{ 'theme-toggle-option-active': theme === 'light' }" aria-hidden="true">
      <img :src="sunIcon" alt="">
    </span>
    <span class="theme-toggle-option" :class="{ 'theme-toggle-option-active': theme === 'dark' }" aria-hidden="true">
      <img :src="moonIcon" alt="">
    </span>
  </button>
</template>
