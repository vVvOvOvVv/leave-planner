<script setup lang="ts">
import { reactive, ref } from 'vue'
import ColorPicker from '../interactables/ColorPicker.vue'
import RemoveTagDialog from '../interactables/RemoveTagDialog.vue'
import { useDateDrafts } from '../../composables/useDateDrafts'
import type { DateFormat, DateGroup } from '../../utils/dates'
import { formats } from '../../types'
import type { Category, FontTone, PlannerData } from '../../types'

const props = defineProps<Pick<PlannerData, 'categories' | 'groups' | 'colors' | 'fontTones' | 'format' | 'holidayImports'> & { storageError: string }>()
const emit = defineEmits<{
  save: [id: Category, groups: DateGroup[]]
  color: [id: Category, color: string]
  'font-tone': [id: Category, tone: FontTone]
  format: [format: DateFormat]
  'add-category': [label: string]
  'rename-category': [id: Category, label: string]
  'remove-category': [id: Category]
  'open-import': []
  'remove-import': [country: string, category: Category]
}>()
const { drafts, refreshDraft, draftChanged, saveDraft } = useDateDrafts(props, (id, groups) => emit('save', id, groups))
const newName = ref('')
const removingId = ref<Category | null>(null)
const nameError = ref('')
const nameDrafts = reactive<Record<Category, string>>({})
const renameErrors = reactive<Record<Category, string>>({})

function validateName(name: string, except?: Category) {
  const label = name.trim()
  if (!label) return 'Enter a tag name.'
  if (label.length > 60) return 'Tag names must be 60 characters or fewer.'
  if (props.categories.some(category => category.id !== except && category.label.toLocaleLowerCase() === label.toLocaleLowerCase())) return 'A tag with this name already exists.'
  return ''
}

function addCategory() {
  nameError.value = validateName(newName.value)
  if (nameError.value) return
  emit('add-category', newName.value.trim())
  newName.value = ''
}

function editCategoryName(id: Category, event: Event) {
  nameDrafts[id] = (event.target as HTMLInputElement).value
  delete renameErrors[id]
}

function renameCategory(id: Category) {
  if (!(id in nameDrafts)) return
  const error = validateName(nameDrafts[id], id)
  if (error) {
    renameErrors[id] = error
    return
  }
  emit('rename-category', id, nameDrafts[id].trim())
  delete nameDrafts[id]
  delete renameErrors[id]
}

function nameKeydown(id: Category, event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'Escape') {
    delete nameDrafts[id]
    delete renameErrors[id]
  } else if (event.key !== 'Enter') return
  event.preventDefault()
  ;(event.target as HTMLInputElement).blur()
}

function removeCategory(id: Category) {
  emit('remove-category', id)
  delete nameDrafts[id]
  delete renameErrors[id]
  removingId.value = null
}

</script>

<template>
  <aside class="sidebar [@media_(550px<width<=800px)]:grid [@media_(550px<width<=800px)]:grid-cols-3 [@media_(550px<width<=800px)]:gap-[.8rem]" aria-label="Date lists and settings">
    <div class="intro [@media_(550px<width<=800px)]:col-span-full">
      <h1>Plan & <br>visualize<br>your <span>breaks</span></h1>
    </div>
    <div class="holiday-imports [@media_(550px<width<=800px)]:col-span-full">
      <button type="button" @click="emit('open-import')">Import public holidays</button>
      <p v-if="holidayImports.length" class="field-note">Recurring imports:</p>
      <ul>
        <li v-for="item in holidayImports" :key="`${item.country}-${item.category}`">
          {{ item.country }} — {{ categories.find(category => category.id === item.category)?.label }}
          <button type="button" class="text-button" :aria-label="`Remove recurring ${item.country} import`" @click="emit('remove-import', item.country, item.category)">Remove</button>
        </li>
      </ul>
    </div>
    <label class="format-label [@media_(550px<width<=800px)]:col-span-full" for="date-format">Date format</label>
    <select id="date-format" class="[@media_(550px<width<=800px)]:col-span-full" :value="format" @change="emit('format', ($event.target as HTMLSelectElement).value as DateFormat)">
      <option v-for="option in formats" :key="option" :value="option">{{ option }}</option>
    </select>

    <form class="tag-add [@media_(550px<width<=800px)]:col-span-full" @submit.prevent="addCategory">
      <label for="new-tag">Add a tag</label>
      <div class="tag-form-row">
        <input id="new-tag" v-model="newName" maxlength="60" placeholder="Tag name" @input="nameError = ''">
        <button type="submit">Add</button>
      </div>
      <p v-if="nameError" class="field-error" role="alert">{{ nameError }}</p>
    </form>

    <section v-for="category in categories" :key="category.id" class="category-editor">
      <div class="category-heading">
        <input class="category-name" :value="nameDrafts[category.id] ?? category.label" maxlength="60" :aria-label="`Rename ${category.label}`" :aria-invalid="!!renameErrors[category.id]" :aria-describedby="renameErrors[category.id] ? `rename-error-${category.id}` : undefined" @input="editCategoryName(category.id, $event)" @blur="renameCategory(category.id)" @keydown="nameKeydown(category.id, $event)">
        <ColorPicker :id="category.id" :label="category.label" :color="colors[category.id]" @color="(id, color) => emit('color', id, color)" />
        <button type="button" class="tag-delete" :aria-label="`Remove ${category.label}`" :title="`Remove ${category.label}`" @click="removingId = category.id"></button>
      </div>
      <p v-if="renameErrors[category.id]" :id="`rename-error-${category.id}`" class="field-error" role="alert">{{ renameErrors[category.id] }}</p>
      <textarea :id="`dates-${category.id}`" :value="drafts[category.id].text" :aria-label="`${category.label} dates`" :placeholder="`One date or range per line (${format})`" rows="3" spellcheck="false" :aria-invalid="!!drafts[category.id].error" @input="draftChanged(category.id, $event)"></textarea>
      <label class="font-tone-control">
        <span>Label text</span>
        <select :value="fontTones[category.id]" :aria-label="`${category.label} label text color`" @change="emit('font-tone', category.id, ($event.target as HTMLSelectElement).value as FontTone)">
          <option value="auto">Auto (recommended)</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </label>
      <p v-if="drafts[category.id].dirty && drafts[category.id].format !== format" class="field-note">Draft uses {{ drafts[category.id].format }} until saved or discarded.</p>
      <p v-if="drafts[category.id].conflict" class="field-error" role="alert">Calendar entries changed while editing. Discard this draft to load the latest list.</p>
      <p v-if="drafts[category.id].error" class="field-error" role="alert">{{ drafts[category.id].error }}</p>
      <div v-if="drafts[category.id].dirty" class="draft-actions">
        <button type="button" :disabled="drafts[category.id].conflict" @click="saveDraft(category.id)">Save list</button>
        <button type="button" class="text-button" @click="refreshDraft(category.id)">Discard draft</button>
      </div>
    </section>
    <RemoveTagDialog v-if="removingId !== null" @confirm="removeCategory(removingId)" @cancel="removingId = null" />
    <p class="sidebar-note [@media_(550px<width<=800px)]:col-span-full">One date or inclusive range per line. Use four-digit years.<br>Saved only in this browser.</p>
    <p v-if="storageError" class="field-error storage-error [@media_(550px<width<=800px)]:col-span-full" role="alert">{{ storageError }}</p>
  </aside>
</template>
