<template>
  <p class="legal-links">
    <a href="/terms" @click.prevent="showLegal('terms')">Terms of Use</a>
    <span aria-hidden="true"> · </span>
    <a href="/privacy" @click.prevent="showLegal('privacy')">Privacy Policy</a>
  </p>
</template>

<script setup>
// "Terms of Use · Privacy Policy", opening each in a modal. The hrefs are the
// real public pages, so a long-press / new tab on the web still works; a tap
// keeps the reader where they were. Used under checkouts (the stores require
// both links there), in onboarding, and on About.
</script>

<style scoped>
.legal-links {
  font-size: var(--text-xs);
  color: var(--ion-color-medium-shade);
  text-align: center;
  margin: var(--space-2) 0;
}

.legal-links a {
  color: inherit;
}
</style>
