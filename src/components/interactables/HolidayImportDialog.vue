<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import { holidayCountries, publicHolidays } from '../../utils/holidays'
import type { Category, CategoryDefinition } from '../../types'
import type { DateGroup } from '../../utils/dates'

const props = defineProps<{ categories: CategoryDefinition[]; year: number }>()
const emit = defineEmits<{ cancel: []; import: [country: string, category: Category, newName: string, recurring: boolean, dates: DateGroup[]] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const countries = ref<[string, string][]>([])
const country = ref('')
const category = ref(props.categories.find(item => item.id === 'public')?.id ?? props.categories[0]?.id ?? '__new__')
const newName = ref('')
const year = ref(props.year)
const importMode = ref<'single' | 'recurring'>('single')
const error = ref('')
const busy = ref(true)

onMounted(async () => {
  dialog.value?.showModal()
  try { countries.value = await holidayCountries(); country.value = countries.value[0]?.[0] ?? '' }
  catch { error.value = 'Unable to load holiday data. Please try again.' }
  finally { busy.value = false }
})

async function submit() {
  error.value = ''
  const name = newName.value.trim()
  if (category.value === '__new__' && (!name || name.length > 60 || props.categories.some(item => item.label.toLocaleLowerCase() === name.toLocaleLowerCase()))) {
    error.value = 'Enter a unique tag name of up to 60 characters.'; return
  }
  if (!country.value) { error.value = 'Select a country.'; return }
  if (importMode.value === 'recurring') {
    emit('import', country.value, category.value, name, true, [])
    return
  }
  if (!Number.isInteger(year.value) || year.value < 1 || year.value > 9999) { error.value = 'Enter a year from 1 to 9999.'; return }
  busy.value = true
  try {
    const dates = await publicHolidays(country.value, year.value)
    if (!dates.length) { error.value = 'No public holidays were found for this country and year.'; return }
    emit('import', country.value, category.value, name, false, dates)
  } catch { error.value = 'Unable to calculate holidays for this country and year.' }
  finally { busy.value = false }
}
</script>

<template>
  <dialog ref="dialog" class="tag-confirm holiday-dialog" aria-labelledby="holiday-title" @close="emit('cancel')">
    <form @submit.prevent="submit">
      <h2 id="holiday-title">Import public holidays</h2>
      <label class="holiday-field"><span>Country</span><select v-model="country" required><option v-for="[code, name] in countries" :key="code" :value="code">{{ name }}</option></select></label>
      <label class="holiday-field"><span>Tag</span><select v-model="category"><option v-for="item in categories" :key="item.id" :value="item.id">{{ item.label }}</option><option value="__new__">Create a new tag</option></select></label>
      <label v-if="category === '__new__'" class="holiday-field"><span>New tag name</span><input v-model="newName" maxlength="60" required></label>
      <label class="holiday-field"><span>Import type</span><select v-model="importMode"><option value="single">Single year</option><option value="recurring">Recalculate each year</option></select></label>
      <label v-if="importMode === 'single'" class="holiday-field"><span>Year</span><input v-model.number="year" type="number" min="1" max="9999" required></label>
      <p v-if="error" class="field-error" role="alert">{{ error }}</p>
      <div class="tag-actions"><button type="submit" :disabled="busy">{{ busy ? 'Loading…' : 'Import' }}</button><button type="button" class="text-button" @click="dialog?.close()">Cancel</button></div>
    </form>
  </dialog>
</template>
