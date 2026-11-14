<template>
  <ion-page>
    <app-header title="Terms of Use" />
    <ion-content :fullscreen="true" class="ion-padding">
      <page-content>
        <legal-document kind="terms" />
      </page-content>
    </ion-content>
  </ion-page>
</template>

<script setup>
// /terms — public, signed in or not. This URL is the one App Store Connect and
// Play Console ask for, so it must load without an account. Text from
// useLegal(); see that file for where each fact comes from. An app can shadow
// this page with its own pages/tabs/terms.vue.
useHead({ title: 'Terms of Use' });
</script>
