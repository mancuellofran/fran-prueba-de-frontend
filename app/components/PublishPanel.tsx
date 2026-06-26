"use client";
import { btnAccent, btnGhost, btnPrimary } from "./ui";

interface PublishPanelProps {
  publishing: boolean;
  confirming: boolean;
  onRequest: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Publish action with a deliberate confirmation step.
 *
 * Publishing goes to the live store, so it must never happen on a single
 * accidental tap. The confirmation is rendered in-page (React state), not a
 * native dialog, so it is styleable, translatable and mobile-friendly.
 */
export function PublishPanel({
  publishing,
  confirming,
  onRequest,
  onCancel,
  onConfirm,
}: PublishPanelProps) {
  if (confirming) {
    return (
      <div className="animate-fade-up rounded-[4px] border border-line bg-surface p-5 sm:p-6">
        <p className="text-[0.9375rem] leading-relaxed text-ink-soft">
          <span className="font-medium text-ink">Vas a publicar en la tienda en vivo.</span>{" "}
          Esto reemplaza la página que ven tus clientes ahora mismo.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onConfirm}
            disabled={publishing}
            className={`${btnAccent} w-full sm:w-auto sm:min-w-[14rem]`}
          >
            {publishing ? (
              <>
                <span className="h-px w-8 bg-paper animate-pulse-rule" aria-hidden />
                Publicando
              </>
            ) : (
              "Sí, publicar ahora"
            )}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={publishing}
            className={`${btnGhost} w-full sm:w-auto`}
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onRequest}
      className={`${btnPrimary} w-full sm:w-auto sm:min-w-[18rem]`}
    >
      Publicar en la tienda en vivo
    </button>
  );
}
