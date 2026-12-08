<script setup lang="ts">
import CalendarPanel from './panels/CalendarPanel.vue'
import SidebarPanel from './panels/SidebarPanel.vue'
import ThemeToggle from './ThemeToggle.vue'
import { usePlanner } from '../composables/usePlanner'

const { groups, colors, fontTones, format, theme, storageError, replaceGroups, applyGroups, removeGroup } = usePlanner()
</script>

<template>
  <div class="app-shell">
    <header class="header">
      <a class="brand" href="#" aria-label="Leave planner home">LEAVE<span>.</span>PLANNER</a>
      <ThemeToggle :theme="theme" @toggle="theme = theme === 'light' ? 'dark' : 'light'" />
    </header>
    <main class="layout">
      <SidebarPanel :groups="groups" :colors="colors" :font-tones="fontTones" :format="format" :storage-error="storageError" @save="replaceGroups" @color="(id, color) => colors[id] = color" @font-tone="(id, tone) => fontTones[id] = tone" @format="format = $event" />
      <CalendarPanel :groups="groups" :colors="colors" :font-tones="fontTones" :format="format" @apply="applyGroups" @remove="removeGroup" />
    </main>
  </div>
</template>
