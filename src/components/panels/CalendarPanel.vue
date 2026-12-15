<script setup lang="ts">
import { computed, ref } from 'vue'
import CategoryContext from '../interactables/CategoryContext.vue'
import { dateKey, formatDate, monthWeeks } from '../../utils/dates'
import { categoryBackground, contrastTextColor, gradientSegmentIndex } from '../../utils/colors'
import { useCalendarSelection } from '../../composables/useCalendarSelection'
import type { Category, PlannerData } from '../../types'
import type { DateGroup } from '../../utils/dates'

const props = defineProps<Pick<PlannerData, 'categories' | 'groups' | 'colors' | 'fontTones' | 'format'>>()
const emit = defineEmits<{
  apply: [id: Category, groups: DateGroup[], enabled: boolean]
  remove: [id: Category, group: DateGroup]
  year: [year: number]
}>()
const today = new Date()
const todayKey = dateKey(today.getFullYear(), today.getMonth() + 1, today.getDate())
const year = ref(today.getFullYear())
const month = ref(today.getMonth() + 1)
const yearError = ref('')
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1))),
)
const { selected, menu, pointerDown, pointerMove, pointerEnd, cancelDrag, openMenu, openMenuButton, toggleCategory, clickDate, clearSelection } = useCalendarSelection(
  (id, groups, enabled) => emit('apply', id, groups, enabled),
)

const weeks = computed(() => monthWeeks(year.value, month.value))
const selectionText = computed(() => `${selected.value.size} ${selected.value.size === 1 ? 'date' : 'dates'} selected`)
const selectedCategories = computed(() => props.categories
  .filter(category => [...selected.value].some(day =>
    props.groups[category.id].some(group => group.start <= day && day <= group.end),
  ))
  .map(category => category.id))
const hoveredGroup = ref<{ id: Category; start: string } | null>(null)
const markedDays = computed(() => {
  const result: Record<string, { background: string | undefined; labels: string }> = {}
  for (const week of weeks.value) {
    for (const day of week) {
      if (!day) continue
      const marked = props.categories.flatMap(category => {
        const group = props.groups[category.id].find(group => group.start <= day && day <= group.end)
        return group ? [{ category, group }] : []
      })
      const highlightedIndex = marked.findIndex(({ category, group }) =>
        category.id === hoveredGroup.value?.id && group.start === hoveredGroup.value.start,
      )
      result[day] = {
        background: categoryBackground(marked.map(({ category }) => props.colors[category.id]), highlightedIndex),
        labels: marked.map(({ category }) => category.label).join(', '),
      }
    }
  }
  return result
})

function moveMonth(delta: number) {
  const index = (year.value - 1) * 12 + month.value - 1 + delta
  if (index < 0 || index >= 9999 * 12) return
  year.value = Math.floor(index / 12) + 1
  emit('year', year.value)
  month.value = index % 12 + 1
  yearError.value = ''
  menu.value = null
}

function setYear(event: Event) {
  const input = event.target as HTMLInputElement
  const nextYear = input.valueAsNumber
  if (Number.isInteger(nextYear) && nextYear >= 1 && nextYear <= 9999) {
    year.value = nextYear
    emit('year', year.value)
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
  hoveredGroup.value = null
}

function groupsOnDate(day: string) {
  return props.categories.flatMap(category => {
    const group = props.groups[category.id].find(item => item.start <= day && day <= item.end)
    return group ? [{ id: category.id, group }] : []
  })
}

function groupAtPointer(event: PointerEvent | MouseEvent, day: string) {
  const groups = groupsOnDate(day)
  if (!groups.length) return undefined
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const index = gradientSegmentIndex(
    event.clientX - bounds.left,
    event.clientY - bounds.top,
    bounds.width,
    bounds.height,
    groups.length,
  )
  return groups[index]
}

function hoverColor(event: PointerEvent, day: string) {
  const target = groupAtPointer(event, day)
  hoveredGroup.value = target ? { id: target.id, start: target.group.start } : null
}

function focusColor(day: string) {
  const target = groupsOnDate(day)[0]
  hoveredGroup.value = target ? { id: target.id, start: target.group.start } : null
}

function handleDayContextMenu(event: MouseEvent, day: string) {
  if (event.target instanceof Element && event.target.closest('.day-number')) {
    openMenu(event, day)
    return
  }
  const target = groupAtPointer(event, day)
  if (target) removeGroup(target.id, target.group)
  else openMenu(event, day)
}

function clearWeekHover(event: PointerEvent | FocusEvent) {
  const week = event.currentTarget as HTMLElement
  if (event.relatedTarget instanceof Node && week.contains(event.relatedTarget)) return
  hoveredGroup.value = null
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

function weekCategories(week: (string | null)[]) {
  return props.categories.filter(category => weekSegments(week, category.id).length > 0)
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
        <button type="button" class="today-button" @click="year = today.getFullYear(); emit('year', year); month = today.getMonth() + 1; yearError = ''">Today</button>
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
    <p class="calendar-help">Right-click a date number to mark it. Hover a color slice to reveal its label and highlight its color; right-click a slice to remove its entire group.</p>
    <div ref="calendar" class="calendar" @pointermove="pointerMove" @pointerup="pointerEnd" @pointercancel="pointerEnd" @lostpointercapture="cancelDrag">
      <div class="weekdays"><span v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day">{{ day }}</span></div>
      <div v-for="(week, weekIndex) in weeks" :key="weekIndex" class="week" :style="{ '--category-count': 1 }" @pointerleave="clearWeekHover" @focusout="clearWeekHover">
        <template v-for="(day, dayIndex) in week" :key="dayIndex">
          <button v-if="day" type="button" class="day" :class="{ selected: selected.has(day), today: day === todayKey, marked: markedDays[day]?.background }" :style="{ gridColumn: dayIndex + 1, '--day-background': markedDays[day]?.background }" :data-date="day" :data-column="dayIndex + 1" :aria-label="`${formatDate(day, format)}${day === todayKey ? ', today' : ''}${markedDays[day]?.labels ? `, ${markedDays[day].labels}` : ''}`" :aria-pressed="selected.has(day)" @pointerdown="pointerDown($event, day)" @pointermove="hoverColor($event, day)" @focus="focusColor(day)" @click.stop="clickDate($event, day)" @contextmenu.stop="handleDayContextMenu($event, day)">
            <span class="day-number">{{ Number(day.slice(-2)) }}</span>
          </button>
          <div v-else class="empty-day" :style="{ gridColumn: dayIndex + 1 }"></div>
        </template>
        <template v-for="category in weekCategories(week)" :key="category.id">
          <div v-for="segment in weekSegments(week, category.id)" v-show="hoveredGroup?.id === category.id && hoveredGroup.start === segment.group.start" :key="segment.group.start" class="group-label revealed" :style="{ gridColumn: `${segment.start} / span ${segment.span}`, gridRow: 2, '--category-color': colors[category.id], '--hover-tint': contrastTextColor(colors[category.id]), '--label-text': contrastTextColor(colors[category.id], fontTones[category.id]) }" @pointerdown.stop @pointerenter="hoveredGroup = { id: category.id, start: segment.group.start }" @contextmenu.prevent.stop="removeGroup(category.id, segment.group)">
            <span :title="`${category.label}: ${formatDate(segment.group.start, format)} – ${formatDate(segment.group.end, format)}`">{{ category.label }}</span>
          </div>
        </template>
      </div>
    </div>
    <div class="legend"><span v-for="category in categories" :key="category.id"><i :style="{ backgroundColor: colors[category.id] }"></i>{{ category.label }}</span></div>
    <CategoryContext v-if="menu" :position="menu" :selected-count="selected.size" :categories="categories" :colors="colors" :initial-categories="selectedCategories" @toggle="toggleCategory" />
  </section>
</template>
