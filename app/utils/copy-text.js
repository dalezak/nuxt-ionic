/**
 * Copies text to the clipboard. Resolves true when it landed, false when it
 * couldn't (no text, no clipboard access).
 *
 * Uses the async Clipboard API, which works in browsers over https and in the
 * Capacitor web view when called from a tap. Falls back to a hidden textarea +
 * execCommand('copy') for older web views, where the async API is missing or
 * refuses outside a secure context.
 *
 * @param {string} text
 * @returns {Promise<boolean>}
 * @example
 * if (await copyText(lesson.text)) showToast('Copied', copyOutline);
 */
export default async function copyText(text) {
  if (!import.meta.client || !text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) { /* fall through to the textarea */ }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch (_) {
    return false;
  }
}
