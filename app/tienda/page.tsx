import Link from "next/link";
import { getStorefrontPage } from "../../lib/live-pages/repository";
import { sanitizeHtml } from "../../lib/sanitize/server";
import { btnPrimary } from "../components/ui";

export const metadata = { title: "Tienda en vivo" };

// Always reflect the latest published version.
export const dynamic = "force-dynamic";

function formatPublished(iso: string): string {
  return new Date(iso).toLocaleString("es-AR", {
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    // h23 keeps midnight as 00, not 24 — es-AR otherwise renders "24:14".
    hourCycle: "h23",
  });
}

export default async function Storefront() {
  // The DB read can throw; this is the page customers see, so a failure must
  // degrade to a calm message, never the framework crash screen.
  let page: Awaited<ReturnType<typeof getStorefrontPage>> = null;
  let loadError = false;
  try {
    page = await getStorefrontPage();
  } catch {
    loadError = true;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="serif-display text-lg">tutienda</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              <span className="eyebrow text-accent">Tienda en vivo</span>
            </span>
          </div>
          <Link
            href="/"
            className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
          >
            Editar en Studio ↗
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:py-24">
        {loadError ? (
          <div className="flex flex-col items-center gap-6 py-16 text-center">
            <span className="h-px w-12 bg-line-strong" aria-hidden />
            <h1 className="serif-display text-3xl sm:text-4xl">
              No pudimos cargar la tienda
            </h1>
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-muted">
              Hubo un problema al traer la página publicada. Volvé a intentar en
              unos segundos.
            </p>
            <Link href="/tienda" className={`${btnPrimary} mt-1`}>
              Reintentar
            </Link>
          </div>
        ) : page ? (
          <div
            className="storefront"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.html) }}
          />
        ) : (
          <div className="flex flex-col items-center gap-6 py-16 text-center">
            <span className="h-px w-12 bg-line-strong" aria-hidden />
            <h1 className="serif-display text-3xl sm:text-4xl">
              Todavía no hay nada publicado
            </h1>
            <p className="max-w-sm text-[0.95rem] leading-relaxed text-muted">
              Cuando publiques una página desde el Studio, va a aparecer acá —
              en vivo, tal como la verán tus clientes.
            </p>
            <Link href="/" className={`${btnPrimary} mt-1`}>
              Ir al Studio
            </Link>
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-6">
          <p className="font-mono text-[0.6875rem] tracking-tight text-muted">
            {page
              ? `Publicado · ${formatPublished(page.publishedAt)}`
              : loadError
                ? "No disponible por ahora"
                : "Sin publicaciones todavía"}
          </p>
        </div>
      </footer>
    </div>
  );
}
