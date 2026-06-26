export type BannerVariant = "success" | "error" | "info";

const variants: Record<BannerVariant, { wrap: string; label: string; text: string }> = {
  success: {
    wrap: "border-success/35 bg-success/[0.07]",
    text: "text-success",
    label: "Listo",
  },
  error: {
    wrap: "border-danger/35 bg-danger/[0.06]",
    text: "text-danger",
    label: "Atención",
  },
  info: {
    wrap: "border-line bg-surface",
    text: "text-muted",
    label: "Info",
  },
};

interface BannerProps {
  variant: BannerVariant;
  children: React.ReactNode;
  cta?: { label: string; href: string };
}

/** Inline status notice — replaces alert() so feedback stays in the page. */
export function Banner({ variant, children, cta }: BannerProps) {
  const v = variants[variant];
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex flex-wrap items-baseline gap-x-3 gap-y-1.5 border-l-2 ${v.wrap} rounded-r-[3px] px-4 py-3 animate-fade-up`}
    >
      <span className={`eyebrow shrink-0 ${v.text}`}>{v.label}</span>
      <p className="text-[0.9375rem] leading-snug text-ink-soft">{children}</p>
      {cta && (
        <a
          href={cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-[0.8125rem] font-semibold ${v.text} underline-offset-4 hover:underline`}
        >
          {cta.label}
        </a>
      )}
    </div>
  );
}
