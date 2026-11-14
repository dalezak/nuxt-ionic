/**
 * A button label while its action is in flight: the label with "…" appended.
 * Pair with a disabled button instead of a spinner. A label that already
 * says it's busy ("Saving…") is left as it is.
 * @param {string} label - The button's label.
 * @param {boolean} busy - True while the action is in flight.
 * @returns {string}
 * @example
 * busyLabel('Play', true) // 'Play…'
 */
export default function (label, busy) {
  if (!busy || !label || label.endsWith('…')) return label;
  return `${label}…`;
}
