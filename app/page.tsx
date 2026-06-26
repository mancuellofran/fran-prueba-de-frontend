"use client";
import { Banner } from "./components/Banner";
import { Preview } from "./components/Preview";
import { PromptForm } from "./components/PromptForm";
import { PublishPanel } from "./components/PublishPanel";
import { VersionHistory } from "./components/VersionHistory";
import { useStudio } from "./components/useStudio";

function Section({
  n,
  title,
  delay,
  children,
}: {
  n: string;
  title: string;
  delay?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="mt-12 animate-fade-up sm:mt-16"
      style={delay ? { animationDelay: delay } : undefined}
    >
      <div className="mb-6 flex items-baseline gap-3 border-b border-line pb-2.5">
        <span className="font-mono text-[0.75rem] text-accent">{n}</span>
        <h2 className="eyebrow text-ink">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function Studio() {
  const studio = useStudio();
  const hasLive = studio.history.length > 0;

  return (
    <main className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-16">
      <header className="flex items-end justify-between gap-6 border-b border-ink pb-5 animate-fade-up">
        <div>
          <p className="eyebrow">Storefront Studio</p>
          <h1 className="serif-display mt-3 text-[2.4rem] leading-[1.02] sm:text-[3.1rem]">
            Publicá con intención.
          </h1>
        </div>
        {hasLive && (
          <a
            href="/tienda"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden shrink-0 items-center gap-1.5 self-center rounded-full border border-line px-3 py-1.5 transition-colors hover:border-ink sm:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            <span className="eyebrow text-ink">Ver tienda en vivo ↗</span>
          </a>
        )}
      </header>

      <p
        className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-muted animate-fade-up"
        style={{ animationDelay: "0.06s" }}
      >
        Generá una landing con IA, revisala y publicala en tu tienda. Nada sale en
        vivo sin que vos lo decidas — y si algo sale mal, lo revertís en un toque.
      </p>

      <Section n="01" title="Generá" delay="0.1s">
        <PromptForm
          prompt={studio.prompt}
          generating={studio.generating}
          onPromptChange={studio.onPromptChange}
          onGenerate={studio.generate}
        />
        {studio.genError && (
          <div className="mt-4">
            <Banner variant="error">{studio.genError}</Banner>
          </div>
        )}
      </Section>

      <Section n="02" title="Revisá y publicá" delay="0.16s">
        {studio.publishMsg && (
          <div className="mb-4">
            <Banner variant={studio.publishMsg.variant} cta={studio.publishMsg.cta}>
              {studio.publishMsg.text}
            </Banner>
          </div>
        )}
        <Preview html={studio.html} />
        {studio.html.length > 0 && (
          <div className="mt-5">
            <PublishPanel
              publishing={studio.publishing}
              confirming={studio.confirmingPublish}
              onRequest={studio.requestPublish}
              onCancel={studio.cancelPublish}
              onConfirm={studio.confirmPublish}
            />
          </div>
        )}
      </Section>

      <Section n="03" title="Versiones publicadas" delay="0.22s">
        <VersionHistory
          pages={studio.history}
          loading={studio.historyLoading}
          error={studio.historyError}
          confirmingId={studio.confirmingRestoreId}
          restoringId={studio.restoringId}
          onRequestRestore={studio.requestRestore}
          onCancelRestore={studio.cancelRestore}
          onConfirmRestore={studio.confirmRestore}
        />
      </Section>

      <footer className="mt-16 border-t border-line pt-5">
        <p className="font-mono text-[0.6875rem] tracking-tight text-muted">
          Storefront Studio — cada publicación es una decisión.
        </p>
      </footer>
    </main>
  );
}
