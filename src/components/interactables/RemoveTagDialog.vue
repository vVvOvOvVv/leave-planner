<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

function confirm() {
  dialog.value?.close()
  emit('confirm')
}

onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" class="tag-confirm" aria-labelledby="remove-tag-title" aria-describedby="remove-tag-description" @close="emit('cancel')">
    <h2 id="remove-tag-title">Remove tag?</h2>
    <p id="remove-tag-description">Remove this tag, its marked dates and recurring holiday imports? Any unsaved list draft will also be lost.</p>
    <div class="tag-actions">
      <button type="button" @click="confirm">Remove tag</button>
      <button type="button" class="text-button" autofocus @click="dialog?.close()">Cancel</button>
    </div>
  </dialog>
</template>
