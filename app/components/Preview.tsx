"use client";
import { useMemo } from "react";
import { sanitizeHtmlClient } from "../../lib/sanitize/client";

interface PreviewProps {
  html: string;
}

/**
 * Renders the generated HTML inside a framed "canvas". Sanitizes in the browser
 * before dangerouslySetInnerHTML — defense in depth alongside the server pass.
 */
export function Preview({ html }: PreviewProps) {
  const safeHtml = useMemo(() => sanitizeHtmlClient(html), [html]);

  return (
    <div className="overflow-hidden rounded-[4px] border border-line bg-surface shadow-[0_1px_0_rgba(22,20,15,0.03),0_8px_24px_-18px_rgba(22,20,15,0.25)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="eyebrow">Vista previa</span>
        <span className="font-mono text-[0.6875rem] tracking-tight text-muted">
          tutienda.com
        </span>
      </div>

      <div className="px-6 py-8 sm:px-10 sm:py-12">
        {html ? (
          <div className="storefront" dangerouslySetInnerHTML={{ __html: safeHtml }} />
        ) : (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="h-px w-10 bg-line-strong" aria-hidden />
            <p className="max-w-[22rem] text-[0.9375rem] leading-relaxed text-muted">
              Tu página va a aparecer acá. Generá una para verla antes de publicarla
              en la tienda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
