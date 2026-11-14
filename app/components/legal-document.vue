<template>
  <article class="legal-document">
    <p v-if="missing.length" class="legal-document__draft" role="note">
      Draft — still to fill in: {{ missing.join(', ') }} (app.config <code>legal</code>).
    </p>
    <p v-if="doc.effective" class="legal-document__effective">
      Effective {{ effectiveLabel }}
    </p>
    <p class="legal-document__intro">{{ doc.intro }}</p>

    <section v-for="section in doc.sections" :key="section.heading" class="legal-document__section">
      <h2>{{ section.heading }}</h2>
      <template v-for="(item, i) in section.body" :key="i">
        <ul v-if="item?.list">
          <li v-for="line in item.list" :key="line">{{ line }}</li>
        </ul>
        <p v-else>{{ item }}</p>
      </template>
    </section>
  </article>
</template>

<script setup>
// Renders one of useLegal()'s documents — the public /privacy and /terms pages
// and the in-app legal modal share it, so a policy reads the same wherever
// it is opened. Plain text by design: no v-html, so config can never inject
// markup into a legal page.
const props = defineProps({
  // 'privacy' | 'terms'
  kind: { type: String, required: true },
});

const { privacy, terms, missing } = useLegal();
const doc = computed(() => (props.kind === 'terms' ? terms.value : privacy.value));

const effectiveLabel = computed(() => {
  const date = new Date(`${doc.value.effective}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? doc.value.effective
    : date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
});
</script>

<style scoped>
.legal-document {
  line-height: var(--leading-normal);
}

.legal-document h2 {
  font-size: var(--text-lg);
  margin: var(--space-6) 0 var(--space-2);
}

.legal-document ul {
  padding-inline-start: var(--space-5);
}

.legal-document li {
  margin-bottom: var(--space-2);
}

.legal-document__effective {
  color: var(--ion-color-medium-shade);
  font-size: var(--text-sm);
}

.legal-document__draft {
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  font-size: var(--text-sm);
}
</style>
