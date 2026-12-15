import { reactive, watch } from 'vue'
import { formatGroups, parseGroups } from '../utils/dates.ts'
import type { DateFormat, DateGroup } from '../utils/dates'
import type { Category, PlannerData } from '../types'

type Draft = { text: string; format: DateFormat; dirty: boolean; conflict: boolean; error: string | null }

export function useDateDrafts(props: Pick<PlannerData, 'categories' | 'groups' | 'format'>, save: (id: Category, groups: DateGroup[]) => void) {
  const drafts = reactive<Record<Category, Draft>>({})

  function refreshDraft(id: Category) {
    const draft = drafts[id]
    draft.text = formatGroups(props.groups[id], props.format)
    draft.format = props.format
    draft.dirty = false
    draft.conflict = false
    draft.error = null
  }

  watch(() => props.categories.map(({ id }) => [id, props.groups[id]] as const), (current, previous) => {
    for (const [id, groups] of current) {
      if (!drafts[id]) drafts[id] = { text: '', format: props.format, dirty: false, conflict: false, error: null }
      // A new category can arrive before the parent has supplied its computed groups.
      if (!groups) continue
      const oldGroups = previous?.find(([oldId]) => oldId === id)?.[1]
      if (!oldGroups || formatGroups(oldGroups, props.format) !== formatGroups(groups, props.format)) {
        if (drafts[id].dirty) drafts[id].conflict = true
        else refreshDraft(id)
      }
    }
    for (const id of Object.keys(drafts)) if (!current.some(([currentId]) => currentId === id)) delete drafts[id]
  }, { immediate: true, flush: 'sync' })
  watch(() => props.format, () => {
    for (const { id } of props.categories) if (!drafts[id].dirty) refreshDraft(id)
  }, { flush: 'sync' })

  function draftChanged(id: Category, event: Event) {
    const draft = drafts[id]
    if (!draft.dirty) draft.format = props.format
    draft.text = (event.target as HTMLTextAreaElement).value
    draft.dirty = true
    draft.error = null
  }

  function saveDraft(id: Category) {
    const draft = drafts[id]
    if (draft.conflict) return
    const result = parseGroups(draft.text, draft.format)
    if (result.error) {
      draft.error = result.error
      return
    }
    draft.dirty = false
    save(id, result.groups)
  }

  return { drafts, refreshDraft, draftChanged, saveDraft }
}
