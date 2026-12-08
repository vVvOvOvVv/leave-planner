import { reactive, watch } from 'vue'
import { formatGroups, parseGroups } from '../utils/dates'
import type { DateFormat, DateGroup } from '../utils/dates'
import { categories } from '../types'
import type { Category, PlannerData } from '../types'

type Draft = { text: string; format: DateFormat; dirty: boolean; conflict: boolean; error: string | null }

export function useDateDrafts(props: Pick<PlannerData, 'groups' | 'format'>, save: (id: Category, groups: DateGroup[]) => void) {
  const drafts = reactive<Record<Category, Draft>>({
    company: { text: '', format: props.format, dirty: false, conflict: false, error: null },
    public: { text: '', format: props.format, dirty: false, conflict: false, error: null },
    leave: { text: '', format: props.format, dirty: false, conflict: false, error: null },
  })

  function refreshDraft(id: Category) {
    const draft = drafts[id]
    draft.text = formatGroups(props.groups[id], props.format)
    draft.format = props.format
    draft.dirty = false
    draft.conflict = false
    draft.error = null
  }

  for (const { id } of categories) {
    watch(() => props.groups[id], () => {
      if (drafts[id].dirty) drafts[id].conflict = true
      else refreshDraft(id)
    }, { immediate: true, flush: 'sync' })
  }
  watch(() => props.format, () => {
    for (const { id } of categories) if (!drafts[id].dirty) refreshDraft(id)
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
