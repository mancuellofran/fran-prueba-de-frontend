"use server";
import { supabase } from "../lib/supabase";
import { generateHtml } from "../lib/llm_stub";

export async function generatePage(prompt: string): Promise<string> {
  return await generateHtml(prompt);
}

export async function publishPage(html: string): Promise<void> {
  // writes straight to the live store
  await supabase.from("live_pages").insert({ html, published_at: new Date().toISOString() });
}
