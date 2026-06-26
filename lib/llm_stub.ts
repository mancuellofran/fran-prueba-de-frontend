// Local stand-in for the landing-page model. There are no API keys: this file
// fakes a model's behaviour so the rest of the app (preview, publish, rollback,
// error states) can be built and tested.
//
// It is intentionally a MOCK, not real AI. Two properties are load-bearing and
// must not change:
//   1. Deterministic per prompt — the smoke test and a stable preview depend on
//      identical input producing identical output (no Math.random / Date).
//   2. ~10% of prompts "fail" like a real model would, so the error states are
//      exercised by normal use.
// What changed from the original one-liner: instead of echoing the prompt back
// (which read as "the AI is broken"), it composes a believable landing — eyebrow,
// hero, subtitle, CTA and feature list — derived from the prompt.

function score01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/** Pick a stable index into a pool from the prompt hash (deterministic). */
function pick<T>(pool: readonly T[], prompt: string, offset = 0): T {
  const base = Math.floor(score01(prompt) * pool.length);
  return pool[(base + offset) % pool.length];
}

/** Escape user text so a prompt containing markup can't break the HTML we emit. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

/** Collapse whitespace and drop boilerplate lead-ins so the topic leads. */
function cleanPrompt(prompt: string): string {
  const collapsed = prompt.trim().replace(/\s+/g, " ");
  const leadIns = [
    /^(crea|creá|crear|genera|generá|generar|hace|hacé|hacer|armá|armar)\s+(una\s+|un\s+|la\s+|el\s+)?/i,
    /^(una\s+|un\s+)?(landing|landing page|página|pagina|web|sitio|tienda)\s+(page\s+)?(para|de|sobre)\s+/i,
  ];
  let out = collapsed;
  for (const re of leadIns) out = out.replace(re, "");
  return out.trim() || collapsed;
}

/** Split into clauses on natural connectors, keeping only meaningful pieces. */
function splitClauses(s: string): string[] {
  return s
    .split(/\s*,\s*|\s+y\s+|\s+e\s+|\s+con\s+/i)
    .map((c) => c.trim())
    .filter((c) => c.length > 2);
}

/** Trim to a max length without cutting a word in half (no mid-word "fieltr"). */
function truncateAtWord(s: string, max: number): string {
  if (s.length <= max) return s;
  const slice = s.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > 0 ? slice.slice(0, lastSpace) : slice).trim();
}

/** Join clauses into one readable sentence ("a, b y c"). */
function joinClauses(clauses: string[]): string {
  if (clauses.length === 1) return clauses[0];
  return `${clauses.slice(0, -1).join(", ")} y ${clauses[clauses.length - 1]}`;
}

const EYEBROWS = [
  "Nueva colección",
  "Recién llegado",
  "Edición limitada",
  "Lo último",
] as const;

const SUBTITLES = [
  "Diseñado para durar, pensado para vos.",
  "Calidad que se nota desde el primer momento.",
  "Lo que estabas buscando, ya disponible.",
] as const;

const FEATURES = [
  "Envío gratis",
  "Cambios sin costo",
  "Pago seguro",
  "Stock limitado",
  "Calidad garantizada",
] as const;

export async function generateHtml(prompt: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 1500)); // pretend latency
  if (score01(prompt) < 0.1) throw new Error("model timeout");

  const topic = cleanPrompt(prompt);
  const clauses = splitClauses(topic);

  const heading = capitalize(truncateAtWord(clauses[0] || topic, 72));
  const rest = clauses.slice(1);
  const subtitle = rest.length
    ? capitalize(joinClauses(rest)) + "."
    : pick(SUBTITLES, prompt);

  // Three store benefits, chosen deterministically so the preview is stable.
  const features = [0, 1, 2].map((i) => pick(FEATURES, prompt, i));

  // Note: <section> tags stay attribute-free so the smoke test's `<section>`
  // substring check keeps matching; classes live on inner elements.
  const featureItems = features
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join("");

  return `<section><div class="hero"><span class="eyebrow">${escapeHtml(
    pick(EYEBROWS, prompt)
  )}</span><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(
    subtitle
  )}</p><a href="#" class="storefront-cta">Comprar ahora</a></div></section><section><ul class="storefront-features">${featureItems}</ul></section>`;
}
