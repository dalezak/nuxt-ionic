import LegalModal from '../components/legal-modal.vue';

/**
 * Opens the Privacy Policy or Terms of Use as a modal over whatever is open.
 * The same text the public /privacy and /terms pages render (useLegal()).
 * @param {'privacy'|'terms'} kind
 * @example
 * showLegal('terms');
 */
export default function showLegal(kind = 'privacy') {
  if (!import.meta.client) return null;
  return showModal(LegalModal, { kind });
}
