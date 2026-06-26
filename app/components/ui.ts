/**
 * Shared button class strings so every action looks consistent.
 *
 * Color semantics: ink = standard primary action; accent (clay) = the live-store
 * consequence (final publish/restore confirmation and the "live" marker); ghost
 * = secondary / cancel.
 */
const btnBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[3px] px-6 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40";

export const btnPrimary = `${btnBase} bg-ink text-paper hover:bg-ink-soft`;
export const btnAccent = `${btnBase} bg-accent text-paper hover:brightness-[0.93]`;
export const btnGhost = `${btnBase} border border-line-strong bg-transparent text-ink hover:bg-ink/[0.04]`;
