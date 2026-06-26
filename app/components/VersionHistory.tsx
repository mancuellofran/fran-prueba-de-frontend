"use client";
import type { LivePage } from "../../lib/live-pages/types";
import { Banner } from "./Banner";
import { btnAccent, btnGhost } from "./ui";

interface VersionHistoryProps {
  pages: LivePage[];
  loading: boolean;
  error: string | null;
  confirmingId: number | null;
  restoringId: number | null;
  onRequestRestore: (id: number) => void;
  onCancelRestore: () => void;
  onConfirmRestore: (id: number) => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    // h23 keeps midnight as 00, not 24 — es-AR otherwise renders "24:14".
    hourCycle: "h23",
  });
}

function versionLabel(page: LivePage): string {
  return page.prompt?.trim() || "Sin descripción";
}

export function VersionHistory({
  pages,
  loading,
  error,
  confirmingId,
  restoringId,
  onRequestRestore,
  onCancelRestore,
  onConfirmRestore,
}: VersionHistoryProps) {
  // The list arrives ordered (published_at DESC, id DESC) from the repository,
  // so the newest published version — the live one — is the first row.
  const liveId = pages[0]?.id ?? null;

  return (
    <div>
      {error && (
        <div className="mb-4">
          <Banner variant="error">{error}</Banner>
        </div>
      )}

      {loading && (
        <ul className="divide-y divide-line border-y border-line">
          {[0, 1].map((i) => (
            <li key={i} className="flex flex-col gap-2 py-5">
              <span className="h-3 w-24 rounded-[2px] bg-line animate-pulse" />
              <span className="h-3 w-2/3 rounded-[2px] bg-line animate-pulse" />
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && pages.length === 0 && (
        <div className="flex flex-col items-center gap-4 border-y border-line py-12 text-center">
          <span className="h-px w-10 bg-line-strong" aria-hidden />
          <p className="max-w-[22rem] text-[0.9375rem] leading-relaxed text-muted">
            Todavía no publicaste ninguna página. La que publiques va a quedar acá,
            lista para restaurar si hace falta.
          </p>
        </div>
      )}

      {!loading && pages.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {pages.map((page) => {
            const isLive = page.id === liveId;
            const isConfirming = page.id === confirmingId;
            const isRestoring = page.id === restoringId;

            return (
              <li
                key={page.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <time
                      dateTime={page.publishedAt}
                      className="font-mono text-[0.75rem] tabular-nums text-muted"
                    >
                      {formatDate(page.publishedAt)}
                    </time>
                    {isLive && (
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                        <span className="eyebrow text-accent">En vivo</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[0.9375rem] text-ink">
                    {versionLabel(page)}
                  </p>
                  {page.sourceVersionId != null && (
                    <p className="mt-0.5 text-[0.8125rem] text-muted">
                      restaurada de v{page.sourceVersionId}
                    </p>
                  )}
                </div>

                {isLive ? null : isConfirming ? (
                  <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onConfirmRestore(page.id)}
                      disabled={isRestoring}
                      className={`${btnAccent} w-full sm:w-auto`}
                    >
                      {isRestoring ? (
                        <>
                          <span className="h-px w-7 bg-paper animate-pulse-rule" aria-hidden />
                          Restaurando
                        </>
                      ) : (
                        "Sí, restaurar"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onCancelRestore}
                      disabled={isRestoring}
                      className={`${btnGhost} w-full sm:w-auto`}
                    >
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestRestore(page.id)}
                    disabled={restoringId != null}
                    aria-label={`Restaurar versión del ${formatDate(page.publishedAt)}`}
                    className="shrink-0 self-start py-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-ink underline-offset-4 transition-colors hover:text-accent hover:underline disabled:opacity-40 sm:self-auto"
                  >
                    Restaurar
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
