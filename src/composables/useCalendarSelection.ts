import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { addDays, groupsFromDates } from '../utils/dates'
import type { Category } from '../types'
import type { DateGroup } from '../utils/dates'

export function useCalendarSelection(apply: (id: Category, groups: DateGroup[], enabled: boolean) => void) {
  const selected = ref(new Set<string>())
  const anchor = ref<string | null>(null)
  const menu = ref<{ x: number; y: number } | null>(null)
  const calendar = useTemplateRef<HTMLElement>('calendar')
  let menuTrigger: HTMLElement | null = null
  let drag: { pointerId: number; start: string; moved: boolean } | null = null

  function selectRange(start: string, end: string) {
    const first = start < end ? start : end
    const last = start < end ? end : start
    const result = new Set<string>()
    for (let day: string | null = first; day && day <= last; day = addDays(day, 1)) result.add(day)
    selected.value = result
  }

  function selectDate(key: string, shift: boolean, toggle: boolean) {
    if (shift && anchor.value) selectRange(anchor.value, key)
    else if (toggle || selected.value.has(key)) {
      const next = new Set(selected.value)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      selected.value = next
      anchor.value = key
    } else {
      selected.value = new Set([key])
      anchor.value = key
    }
  }

  function pointerDown(event: PointerEvent, key: string) {
    if (event.button !== 0) return
    menu.value = null
    selectDate(key, event.shiftKey, event.ctrlKey || event.metaKey)
    drag = { pointerId: event.pointerId, start: key, moved: false }
    calendar.value?.setPointerCapture(event.pointerId)
  }

  function pointerMove(event: PointerEvent) {
    if (!drag || drag.pointerId !== event.pointerId) return
    const week = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('.week')
    if (!week) return
    const bounds = week.getBoundingClientRect()
    const column = Math.floor((event.clientX - bounds.left) / bounds.width * 7) + 1
    const key = week.querySelector<HTMLElement>(`[data-column="${column}"]`)?.dataset.date
    if (key && key !== drag.start) {
      drag.moved = true
      selectRange(drag.start, key)
      anchor.value = drag.start
    } else if (key && drag.moved) selectRange(drag.start, key)
  }

  function pointerEnd(event: PointerEvent) {
    if (drag?.pointerId === event.pointerId) drag = null
  }

  function openMenu(event: MouseEvent, key?: string) {
    event.preventDefault()
    if (key && !selected.value.has(key)) {
      selected.value = new Set([key])
      anchor.value = key
    }
    if (!selected.value.size) return
    menuTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    menu.value = { x: Math.max(8, Math.min(event.clientX, window.innerWidth - 260)), y: Math.max(8, Math.min(event.clientY, window.innerHeight - 200)) }
  }

  function openMenuButton(event: MouseEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    if (!selected.value.size) return
    menuTrigger = event.currentTarget as HTMLElement
    menu.value = { x: Math.max(8, Math.min(rect.left, window.innerWidth - 260)), y: Math.max(8, Math.min(rect.bottom + 5, window.innerHeight - 200)) }
  }

  function toggleCategory(id: Category, enabled: boolean) {
    if (!selected.value.size) return
    apply(id, groupsFromDates(selected.value), enabled)
  }

  function clickDate(event: MouseEvent, key: string) {
    if (event.detail === 0) selectDate(key, event.shiftKey, event.ctrlKey || event.metaKey)
  }

  function clearSelection() {
    selected.value = new Set()
    anchor.value = null
  }

  function closeMenu(event: KeyboardEvent) {
    if (event.key === 'Escape' && menu.value) {
      menu.value = null
      menuTrigger?.focus()
    }
  }

  onMounted(() => window.addEventListener('keydown', closeMenu))
  onUnmounted(() => window.removeEventListener('keydown', closeMenu))
  return { selected, menu, pointerDown, pointerMove, pointerEnd, cancelDrag: () => { drag = null }, openMenu, openMenuButton, toggleCategory, clickDate, clearSelection }
}
