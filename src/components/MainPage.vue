<script setup lang="ts">
import HeaderPanel from './panels/HeaderPanel.vue'
import CalendarPanel from './panels/CalendarPanel.vue'
import SidebarPanel from './panels/SidebarPanel.vue'
import FooterPanel from './panels/FooterPanel.vue'
import { usePlanner } from '../composables/usePlanner'
import { useHolidayImports } from '../composables/useHolidayImports'
import HolidayImportDialog from './interactables/HolidayImportDialog.vue'

const planner = usePlanner()
const { categories, colors, fontTones, format, theme, storageError, holidayImports, applyGroups, addCategory, renameCategory, removeCategory, removeHolidayImport } = planner
const { showImport, year, holidayError, calendarGroups, importHolidays, removeMarked, saveMarked } = useHolidayImports(planner)
</script>

<template>
  <div class="app-shell">
    <HeaderPanel v-model:theme="theme" />
    <main class="layout">
      <SidebarPanel :categories="categories" :groups="calendarGroups" :colors="colors" :font-tones="fontTones" :format="format" :holiday-imports="holidayImports" :storage-error="storageError || holidayError" @save="saveMarked" @color="(id, color) => colors[id] = color" @font-tone="(id, tone) => fontTones[id] = tone" @format="format = $event" @add-category="addCategory" @rename-category="renameCategory" @remove-category="removeCategory" @open-import="showImport = true" @remove-import="removeHolidayImport" />
      <CalendarPanel :categories="categories" :groups="calendarGroups" :colors="colors" :font-tones="fontTones" :format="format" @year="year = $event" @apply="(id, dates, enabled) => enabled ? applyGroups(id, dates) : removeMarked(id, dates)" @remove="(id, group) => removeMarked(id, [group])" />
    </main>
  </div>
  <FooterPanel />
  <HolidayImportDialog v-if="showImport" :categories="categories" :year="year" @cancel="showImport = false" @import="importHolidays" />
</template>
