<script setup lang="ts">
import { computed, ref } from 'vue'
import { dateKey, formatDate, monthWeeks } from '../../utils/dates'
import { contrastTextColor } from '../../utils/colors'
import { useCalendarSelection } from '../../composables/useCalendarSelection'
import type { Category, PlannerData } from '../../types'
import { categories } from '../../types'
import type { DateGroup } from '../../utils/dates'

const props = defineProps<Pick<PlannerData, 'groups' | 'colors' | 'fontTones' | 'format'>>()
const emit = defineEmits<{
  apply: [id: Category, groups: DateGroup[]]
  remove: [id: Category, group: DateGroup]
}>()
const today = new Date()
const todayKey = dateKey(today.getFullYear(), today.getMonth() + 1, today.getDate())
const year = ref(today.getFullYear())
const month = ref(today.getMonth() + 1)
const yearError = ref('')
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1))),
)
const { selected, menu, pointerDown, pointerMove, pointerEnd, cancelDrag, openMenu, openMenuButton, applyCategory, clickDate, clearSelection, navigateMenu } = useCalendarSelection((id, groups) => emit('apply', id, groups))

const weeks = computed(() => monthWeeks(year.value, month.value))
const selectionText = computed(() => `${selected.value.size} ${selected.value.size === 1 ? 'date' : 'dates'} selected`)

function moveMonth(delta: number) {
  const index = (year.value - 1) * 12 + month.value - 1 + delta
  if (index < 0 || index >= 9999 * 12) return
  year.value = Math.floor(index / 12) + 1
  month.value = index % 12 + 1
  yearError.value = ''
  menu.value = null
}

function setYear(event: Event) {
  const input = event.target as HTMLInputElement
  const nextYear = input.valueAsNumber
  if (Number.isInteger(nextYear) && nextYear >= 1 && nextYear <= 9999) {
    year.value = nextYear
    yearError.value = ''
    menu.value = null
  } else {
    input.value = String(year.value)
    yearError.value = 'Enter a year from 1 to 9999.'
  }
}

function removeGroup(id: Category, group: DateGroup) {
  emit('remove', id, group)
  menu.value = null
}

function weekSegments(week: (string | null)[], id: Category) {
  const first = week.find((day): day is string => day !== null)
  const last = [...week].reverse().find((day): day is string => day !== null)
  if (!first || !last) return []
  return props.groups[id].filter(group => group.start <= last && group.end >= first).map(group => {
    const start = week.findIndex(day => day !== null && day >= group.start && day <= group.end)
    let end = start
    while (end + 1 < week.length && week[end + 1] !== null && week[end + 1]! <= group.end) end++
    return { group, start: start + 1, span: end - start + 1 }
  })
}

</script>

<template>
  <section class="calendar-area" aria-label="Leave calendar" @click="menu = null">
    <div class="calendar-heading">
      <div>
        <h2 class="calendar-title">
          <select v-model.number="month" aria-label="Choose month" @change="menu = null; yearError = ''">
            <option v-for="(name, index) in monthNames" :key="name" :value="index + 1">{{ name }}</option>
          </select>
          <input :value="year" type="number" min="1" max="9999" step="1" aria-label="Choose year" :aria-describedby="yearError ? 'year-error' : undefined" @change="setYear">
        </h2>
        <p v-if="yearError" id="year-error" class="field-error" role="alert">{{ yearError }}</p>
      </div>
      <div class="navigation" aria-label="Calendar navigation">
        <button type="button" aria-label="Previous year" :disabled="year === 1" @click="moveMonth(-12)">«</button>
        <button type="button" aria-label="Previous month" :disabled="year === 1 && month === 1" @click="moveMonth(-1)">‹</button>
        <button type="button" class="today-button" @click="year = today.getFullYear(); month = today.getMonth() + 1; yearError = ''">Today</button>
        <button type="button" aria-label="Next month" :disabled="year === 9999 && month === 12" @click="moveMonth(1)">›</button>
        <button type="button" aria-label="Next year" :disabled="year === 9999" @click="moveMonth(12)">»</button>
      </div>
    </div>
    <div class="selection-bar">
      <div><strong>{{ selectionText }}</strong><span> Click, Shift / Ctrl-click, or drag to select.</span></div>
      <div class="selection-actions">
        <button type="button" :disabled="!selected.size" @click.stop="openMenuButton">Mark selected ▾</button>
        <button type="button" class="text-button" :disabled="!selected.size" @click="clearSelection">Clear</button>
      </div>
    </div>
    <p class="calendar-help">Right-click dates to mark them. Right-click a label or use × to remove its entire group.</p>
    <div ref="calendar" class="calendar" @pointermove="pointerMove" @pointerup="pointerEnd" @pointercancel="pointerEnd" @lostpointercapture="cancelDrag">
      <div class="weekdays"><span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day">{{ day }}</span></div>
      <div v-for="(week, weekIndex) in weeks" :key="weekIndex" class="week">
        <template v-for="(day, dayIndex) in week" :key="dayIndex">
          <button v-if="day" type="button" class="day" :class="{ selected: selected.has(day), today: day === todayKey }" :style="{ gridColumn: dayIndex + 1 }" :data-date="day" :data-column="dayIndex + 1" :aria-label="`${formatDate(day, format)}${day === todayKey ? ', today' : ''}`" :aria-pressed="selected.has(day)" @pointerdown="pointerDown($event, day)" @click.stop="clickDate($event, day)" @contextmenu.stop="openMenu($event, day)">
            <span>{{ Number(day.slice(-2)) }}</span>
          </button>
          <div v-else class="empty-day" :style="{ gridColumn: dayIndex + 1 }"></div>
        </template>
        <template v-for="(category, categoryIndex) in categories" :key="category.id">
          <div v-for="segment in weekSegments(week, category.id)" :key="segment.group.start" class="group-label" :style="{ gridColumn: `${segment.start} / span ${segment.span}`, gridRow: categoryIndex + 2, '--category-color': colors[category.id], '--hover-tint': contrastTextColor(colors[category.id]), '--label-text': contrastTextColor(colors[category.id], fontTones[category.id]) }" @pointerdown.stop @contextmenu.prevent.stop="removeGroup(category.id, segment.group)">
            <span :title="`${category.label}: ${formatDate(segment.group.start, format)} – ${formatDate(segment.group.end, format)}`">{{ category.short }}</span>
            <button type="button" :aria-label="`Remove ${category.label}, ${formatDate(segment.group.start, format)} to ${formatDate(segment.group.end, format)}`" @click.stop="removeGroup(category.id, segment.group)">×</button>
          </div>
        </template>
      </div>
    </div>
    <div class="legend"><span v-for="category in categories" :key="category.id"><i :style="{ backgroundColor: colors[category.id] }"></i>{{ category.label }}</span></div>
    <div v-if="menu" ref="categoryMenu" class="context-menu" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }" role="menu" aria-label="Mark selected dates" @click.stop @contextmenu.prevent @keydown="navigateMenu">
      <p>MARK {{ selectionText.toUpperCase() }}</p>
      <button v-for="category in categories" :key="category.id" type="button" role="menuitem" @click="applyCategory(category.id)"><span class="color-dot" :style="{ backgroundColor: colors[category.id] }"></span>{{ category.label }}</button>
    </div>
  </section>
</template>
