<script setup lang="ts">
import { useDateDrafts } from '../../composables/useDateDrafts'
import { contrastTextColor } from '../../utils/colors'
import type { DateFormat, DateGroup } from '../../utils/dates'
import { categories, formats } from '../../types'
import type { Category, FontTone, PlannerData } from '../../types'

const props = defineProps<Pick<PlannerData, 'groups' | 'colors' | 'fontTones' | 'format'> & { storageError: string }>()
const emit = defineEmits<{
  save: [id: Category, groups: DateGroup[]]
  color: [id: Category, color: string]
  'font-tone': [id: Category, tone: FontTone]
  format: [format: DateFormat]
}>()
const { drafts, refreshDraft, draftChanged, saveDraft } = useDateDrafts(props, (id, groups) => emit('save', id, groups))
</script>

<template>
  <aside class="sidebar [@media_(550px<width<=800px)]:grid [@media_(550px<width<=800px)]:grid-cols-3 [@media_(550px<width<=800px)]:gap-[.8rem]" aria-label="Date lists and settings">
    <div class="intro [@media_(550px<width<=800px)]:col-span-full">
      <h1>Plan & <br>visualize<br>your <span>breaks</span></h1>
    </div>
    <label class="format-label [@media_(550px<width<=800px)]:col-span-full" for="date-format">Date format</label>
    <select id="date-format" class="[@media_(550px<width<=800px)]:col-span-full" :value="format" @change="emit('format', ($event.target as HTMLSelectElement).value as DateFormat)">
      <option v-for="option in formats" :key="option" :value="option">{{ option }}</option>
    </select>

    <section v-for="category in categories" :key="category.id" class="category-editor">
      <div class="category-heading">
        <label :for="`dates-${category.id}`"><span class="color-dot" :style="{ backgroundColor: colors[category.id] }"></span>{{ category.label }}</label>
        <input :value="colors[category.id]" type="color" :aria-label="`${category.label} color`" :title="`Change ${category.label} color`" @input="emit('color', category.id, ($event.target as HTMLInputElement).value)">
      </div>
      <textarea :id="`dates-${category.id}`" :value="drafts[category.id].text" :placeholder="`One date or range per line (${format})`" rows="3" spellcheck="false" :aria-invalid="!!drafts[category.id].error" @input="draftChanged(category.id, $event)"></textarea>
      <label class="font-tone-control">
        <span>Label text</span>
        <select :value="fontTones[category.id]" :aria-label="`${category.label} label text color`" @change="emit('font-tone', category.id, ($event.target as HTMLSelectElement).value as FontTone)">
          <option value="auto">Auto (recommended)</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </label>
      <p class="font-tone-recommendation">Recommended: {{ contrastTextColor(colors[category.id]) === '#000000' ? 'dark' : 'light' }} text for this color.</p>
      <p v-if="drafts[category.id].dirty && drafts[category.id].format !== format" class="field-note">Draft uses {{ drafts[category.id].format }} until saved or discarded.</p>
      <p v-if="drafts[category.id].conflict" class="field-error" role="alert">Calendar entries changed while editing. Discard this draft to load the latest list.</p>
      <p v-if="drafts[category.id].error" class="field-error" role="alert">{{ drafts[category.id].error }}</p>
      <div v-if="drafts[category.id].dirty" class="draft-actions">
        <button type="button" :disabled="drafts[category.id].conflict" @click="saveDraft(category.id)">Save list</button>
        <button type="button" class="text-button" @click="refreshDraft(category.id)">Discard draft</button>
      </div>
    </section>
    <p class="sidebar-note [@media_(550px<width<=800px)]:col-span-full">One date or inclusive range per line. Use four-digit years.<br>Saved only in this browser.</p>
    <p v-if="storageError" class="field-error storage-error [@media_(550px<width<=800px)]:col-span-full" role="alert">{{ storageError }}</p>
  </aside>
</template>
