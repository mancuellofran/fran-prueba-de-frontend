// Deterministic per-prompt so the smoke test is stable, but ~10% of prompts still
// "fail" like a real model would, which is why you need error states.
function score01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export async function generateHtml(prompt: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 1500)); // pretend latency
  if (score01(prompt) < 0.1) throw new Error("model timeout");
  return `<section><h2>${prompt.slice(0, 60)}</h2><p>Shop now.</p></section>`;
}
