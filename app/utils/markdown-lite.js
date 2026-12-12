/**
 * A deliberately small Markdown subset — the parts people actually type into a
 * journal, a note or a reflection: headings, bold, italic, inline code, bullet
 * and numbered lists, links, and blank-line paragraphs.
 *
 * Why not a library: this renders USER-AUTHORED text. `marked` and friends emit
 * raw HTML by default (that's the point of Markdown), so using one safely means
 * pairing it with a sanitizer and keeping both patched — two dependencies and an
 * ongoing obligation, to render six constructs. Here the input is HTML-escaped
 * FIRST and only a fixed whitelist of tags is introduced afterwards, so there is
 * no path from user text to live markup. A `<script>` in an entry renders as the
 * literal characters the user typed.
 *
 * What it does NOT do, on purpose: tables, block quotes, images, reference
 * links, nested lists, raw HTML passthrough. If a surface needs those, it wants
 * a real parser and a sanitizer, not this.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, ch => ESCAPES[ch]);
}

// Inline marks, applied to already-escaped text. Order matters: bold before
// italic, or `**x**` is eaten as two italics.
function inline(text) {
  return text
    // A run of three or more underscores is a fill-in BLANK ("When I ___, they
    // tend to ___"), not markup — authored prompts use it everywhere. Left as
    // underscores, the emphasis rules below paired blanks with each other and
    // with a real `_italic_` around them, so "_With ___, loving well looks like
    // ___._" rendered as scrambled bold-italic. Encoded as entities here, they
    // are no longer `_` to those rules and still display as underscores.
    .replace(/_{3,}/g, run => '&#95;'.repeat(run.length))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    // The emphasised run must START and END on a non-space character, which is
    // what real Markdown requires and what keeps arithmetic out of it: with a
    // plain `[^*\n]+` here, "3 * 4 * 5" renders as "3 <em> 4 </em> 5". Either a
    // single non-space character, or non-space ... non-space.
    .replace(/(^|[\s(])\*(\S|\S[^*\n]*\S)\*/g, '$1<em>$2</em>')
    .replace(/(^|[\s(])_(\S|\S[^_\n]*\S)_/g, '$1<em>$2</em>')
    // Links: only http(s), and the URL is already escaped — no javascript: path.
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}

/**
 * The INLINE half of the subset only — bold, italic, code, links — with no
 * block handling: no paragraphs, no lists, no headings, no wrapping element.
 *
 * For prose that is already inside a `<p>`, a `<li>`, or a `<span>` and must
 * stay inline. `markdownLite` cannot be used there: it emits block elements,
 * and a `<p>` inside a `<p>` is closed by the parser before the text arrives.
 *
 * Same safety contract as `markdownLite` — the input is HTML-escaped BEFORE any
 * markup is introduced, so the output is safe for `v-html` and a `<script>` in
 * a lesson renders as the characters someone typed.
 *
 * @param {string} text
 * @returns {string} HTML fragment, no block wrapper.
 * @example
 * inlineMarkdown("the pattern that feels like *you*")
 * // → 'the pattern that feels like <em>you</em>'
 */
export function inlineMarkdown(text) {
  return inline(escapeHtml(String(text ?? '')));
}

/**
 * Render a Markdown subset to a safe HTML string.
 * @param {string} text
 * @returns {string} HTML, safe to use with v-html (input is escaped first).
 */
export default function markdownLite(text) {
  const source = String(text ?? '').replace(/\r\n/g, '\n');
  if (!source.trim()) return '';

  const html = [];
  let list = null;   // 'ul' | 'ol' | null — the open list, if any

  const closeList = () => {
    if (list) { html.push(`</${list}>`); list = null; }
  };
  const openList = (kind) => {
    if (list !== kind) { closeList(); html.push(`<${kind}>`); list = kind; }
  };

  for (const raw of source.split('\n')) {
    const line = raw.trim();

    if (!line) { closeList(); continue; }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      closeList();
      // Headings cap at h3: this renders inside cards and pages that own their
      // own h1/h2, and a user's `#` shouldn't outrank the page's title.
      const level = Math.min(3, heading[1].length + 1);
      html.push(`<h${level}>${inline(escapeHtml(heading[2]))}</h${level}>`);
      continue;
    }

    const bullet = line.match(/^[-*+]\s+(.*)$/);
    if (bullet) {
      openList('ul');
      html.push(`<li>${inline(escapeHtml(bullet[1]))}</li>`);
      continue;
    }

    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (numbered) {
      openList('ol');
      html.push(`<li>${inline(escapeHtml(numbered[1]))}</li>`);
      continue;
    }

    closeList();
    html.push(`<p>${inline(escapeHtml(line))}</p>`);
  }

  closeList();
  return html.join('');
}

/**
 * The same subset, flattened to plain text — for previews, titles and anywhere
 * truncation would otherwise cut a tag in half.
 * @param {string} text
 * @returns {string}
 */
export function stripMarkdown(text) {
  return String(text ?? '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/_([^_\n]+)_/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .trim();
}

/**
 * The same subset as plain text that keeps its SHAPE — for text leaving the app
 * (a copy, a share). Unlike `stripMarkdown` (previews: one flat line), list
 * markers, numbering and paragraph breaks stay; only the inline markers go —
 * **strong**, __strong__, *emphasis*, _emphasis_, `code`, [links](url) and
 * heading hashes. A marker counts only when it hugs a word on the inside and
 * isn't glued to a word outside, so fill-in blanks (____) and snake_case survive.
 * @param {string} text
 * @returns {string}
 * @example
 * plainText("Say _I'd like_ ____ **out loud**.") // "Say I'd like ____ out loud."
 */
export function plainText(text) {
  return String(text ?? '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/(^|[^*\w])\*\*(?![\s*])(.+?)(?<![\s*])\*\*(?![\w*])/g, '$1$2')
    .replace(/(^|[^_\w])__(?![\s_])(.+?)(?<![\s_])__(?![\w_])/g, '$1$2')
    .replace(/(^|[^*\w])\*(?![\s*])(.+?)(?<![\s*])\*(?![\w*])/g, '$1$2')
    .replace(/(^|[^_\w])_(?![\s_])(.+?)(?<![\s_])_(?![\w_])/g, '$1$2')
    .trim();
}
