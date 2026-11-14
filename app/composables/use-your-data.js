// Extension point for the /your-data page: other layers add a notice to the
// Delete card without this layer knowing they exist.
//
// The case that needed it: deleting an account does not cancel a store
// subscription — Apple and Google keep billing until the person cancels with
// them, and Apple asks apps to say so before deletion. Billing lives in
// nuxt-plans, which this public layer must not import. So nuxt-plans registers
// its notice from a plugin, the same seam as useOnboardingGate's registerModal:
//
//   // <layer>/app/plugins/your-data.js
//   import SubscriptionDeleteNotice from '../components/subscription-delete-notice.vue';
//   export default defineNuxtPlugin(() => {
//     useYourData().registerDeleteNotice(SubscriptionDeleteNotice);
//   });
//
// A notice component decides for itself whether it has anything to say (no
// active subscription → render nothing). Registering the same component twice
// is a no-op, so a universal plugin re-running per request can't stack copies.

const deleteNotices = shallowReactive([]);

export function useYourData() {
  function registerDeleteNotice(component) {
    if (component && !deleteNotices.includes(component)) deleteNotices.push(component);
  }

  return { deleteNotices, registerDeleteNotice };
}
