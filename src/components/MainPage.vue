<script setup lang="ts">
import HeaderPanel from './panels/HeaderPanel.vue'
import CalendarPanel from './panels/CalendarPanel.vue'
import SidebarPanel from './panels/SidebarPanel.vue'
import FooterPanel from './panels/FooterPanel.vue'
import { usePlanner } from '../composables/usePlanner'

const { groups, colors, fontTones, format, theme, storageError, replaceGroups, applyGroups, removeGroup } = usePlanner()
</script>

<template>
  <div class="app-shell">
    <HeaderPanel v-model:theme="theme" />
    <main class="layout">
      <SidebarPanel :groups="groups" :colors="colors" :font-tones="fontTones" :format="format" :storage-error="storageError" @save="replaceGroups" @color="(id, color) => colors[id] = color" @font-tone="(id, tone) => fontTones[id] = tone" @format="format = $event" />
      <CalendarPanel :groups="groups" :colors="colors" :font-tones="fontTones" :format="format" @apply="applyGroups" @remove="removeGroup" />
    </main>
  </div>
  <FooterPanel />
</template>
