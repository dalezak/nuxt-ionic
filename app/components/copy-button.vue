<!--
  Copy button — an icon-only button that copies `text` to the clipboard and
  confirms with a toast. Sized like nuxt-likes' like-button so the two sit on
  one action row.

    <copy-button :text="item.text" />
    <copy-button :text="() => buildText(item)" toast="Concept copied" />

  `text` may be a function, so a caller can defer building a long string until
  the tap. Emits `copied(text)` after a successful copy.
-->
<template>
  <ion-button fill="clear" size="default" class="copy-button" :aria-label="label" :title="label" @click="onCopy">
    <ion-icon :icon="copyOutline" slot="icon-only" color="medium"></ion-icon>
  </ion-button>
</template>

<script setup>
import { checkmarkOutline, copyOutline } from 'ionicons/icons';
import copyText from '../utils/copy-text';

const props = defineProps({
  text: { type: [String, Function], default: '' },
  label: { type: String, default: 'Copy' },
  toast: { type: String, default: 'Copied' },
});

const emit = defineEmits(['copied']);

async function onCopy(event) {
  event?.stopPropagation?.();
  const text = (typeof props.text === 'function' ? props.text() : props.text) ?? '';
  if (!text.trim()) return;
  if (await copyText(text)) {
    showToast(props.toast, checkmarkOutline);
    emit('copied', text);
  } else {
    showToastError("Couldn't copy");
  }
}
</script>

<style lang="scss">
.copy-button {
  flex-shrink: 0;
}
</style>
