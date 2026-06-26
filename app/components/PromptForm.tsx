"use client";
import { btnPrimary } from "./ui";

interface PromptFormProps {
  prompt: string;
  generating: boolean;
  onPromptChange: (value: string) => void;
  onGenerate: () => void;
}

/** Prompt input + Generate button with an understated loading state. */
export function PromptForm({
  prompt,
  generating,
  onPromptChange,
  onGenerate,
}: PromptFormProps) {
  const disabled = generating || prompt.trim().length === 0;

  return (
    <div>
      <label htmlFor="prompt" className="eyebrow mb-3 block">
        Describí tu página
      </label>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        rows={4}
        placeholder="Una landing para una promo de sombreros de verano con 20% de descuento…"
        disabled={generating}
        className="w-full resize-y rounded-[3px] border border-line bg-surface px-4 py-3.5 text-[1.0625rem] leading-relaxed text-ink transition-colors placeholder:text-muted/60 focus:border-ink-soft focus:outline-none disabled:opacity-60"
      />
      <div className="mt-4">
        <button
          type="button"
          onClick={onGenerate}
          disabled={disabled}
          className={`${btnPrimary} group w-full sm:w-auto sm:min-w-[15rem]`}
        >
          {generating ? (
            <>
              <span className="h-px w-8 bg-paper animate-pulse-rule" aria-hidden />
              Generando
            </>
          ) : (
            <>
              Generar página
              <span className="transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
