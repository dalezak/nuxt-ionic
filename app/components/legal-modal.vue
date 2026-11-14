<template>
  <modal-header :title="kind === 'terms' ? 'Terms of Use' : 'Privacy Policy'" @close="onClose" />
  <ion-content class="ion-padding">
    <page-content>
      <legal-document :kind="kind" />
    </page-content>
  </ion-content>
</template>

<script setup>
// A policy opened from inside the app — under a checkout, in onboarding, on
// Profile. A modal rather than a route: from a checkout (itself often a modal)
// a navigation would land behind it, and the reader is mid-decision; reading
// the terms should cost them nothing to get back from.
defineProps({
  // 'privacy' | 'terms'
  kind: { type: String, required: true },
});

function onClose() { modalController.dismiss(); }
</script>
