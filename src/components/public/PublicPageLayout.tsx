import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Printer } from "lucide-react";
import { PRODUCTION_ORIGIN, OPERATOR_ORIGIN } from "@/lib/constants";
import type { PublicPageEntry } from "@/lib/content/public-pages";
import { PrintPageButton } from "./PrintPageButton";
import { ManageCookiesButton } from "./ManageCookiesButton";

function renderAction(action: { label: string; target: string }, primary: boolean) {
  const cls = primary
    ? "min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
    : "min-h-[46px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium text-[var(--mw-ink)] inline-flex items-center justify-center gap-2 hover:bg-[var(--mw-ink)]/[0.04] transition-colors";

  if (action.target === "action:preferences") {
    return <ManageCookiesButton key={action.label} label={action.label} className={cls} />;
  }
  if (action.target === "action:track") {
    return (
      <a key={action.label} href="#track-case" className={cls}>
        {action.label}
      </a>
    );
  }
  if (action.target.startsWith("tel:")) {
    return (
      <a key={action.label} href={action.target} className={cls}>
        {action.label}
      </a>
    );
  }
  if (action.target.startsWith("http")) {
    return (
      <a
        key={action.label}
        href={action.target}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
      >
        {action.label} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link key={action.label} href={action.target} className={cls}>
      {action.label}
      {primary && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
    </Link>
  );
}

export function PublicPageLayout({
  page,
  eyebrow,
  breadcrumbLabel,
  parentBreadcrumb,
  isPolicy = false,
  topSlot,
  afterLeadSlot,
  bottomSlot,
  hideSections = false,
}: {
  page: PublicPageEntry;
  eyebrow?: string;
  breadcrumbLabel?: string;
  parentBreadcrumb?: { label: string; href: string };
  isPolicy?: boolean;
  topSlot?: React.ReactNode;
  afterLeadSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  hideSections?: boolean;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: PRODUCTION_ORIGIN },
          ...(parentBreadcrumb
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: parentBreadcrumb.label,
                  item: `${PRODUCTION_ORIGIN}${parentBreadcrumb.href}`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: breadcrumbLabel ?? page.title,
                  item: page.canonical,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: breadcrumbLabel ?? page.title,
                  item: page.canonical,
                },
              ]),
        ],
      },
      {
        "@type": "Organization",
        name: "AXIOMIS TECHNOLOGIES",
        url: OPERATOR_ORIGIN,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-8 text-[13px] text-[var(--mw-ink-subtle)] no-print">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-[var(--mw-ink)]">
              Home
            </Link>
          </li>
          {parentBreadcrumb && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={parentBreadcrumb.href} className="hover:text-[var(--mw-ink)]">
                  {parentBreadcrumb.label}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-[var(--mw-ink)]">
            {breadcrumbLabel ?? page.title}
          </li>
        </ol>
      </nav>

      {/* Editorial header */}
      <header className="max-w-[72ch] space-y-4 pb-8 border-b border-[var(--mw-border)]">
        {eyebrow && (
          <p className="text-[12.5px] font-medium tracking-[0.04em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {eyebrow}
          </p>
        )}
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.06] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 4.8vw, 60px)" }}
        >
          {page.title}
        </h1>
        <p className="text-[17px] sm:text-[18.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          {page.lead}
        </p>

        {page.actions.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-3 no-print">
            {page.actions.map((action, idx) => renderAction(action, idx === 0))}
            {isPolicy && <PrintPageButton />}
          </div>
        )}

        {isPolicy && (
          <dl className="pt-4 flex flex-wrap gap-x-8 gap-y-2 text-[13px] text-[var(--mw-ink-subtle)]">
            <div>
              <dt className="inline">Operator: </dt>
              <dd className="inline text-[var(--mw-ink)] font-medium">AXIOMIS TECHNOLOGIES</dd>
            </div>
            <div>
              <dt className="inline">Platform: </dt>
              <dd className="inline text-[var(--mw-ink)]">meritwise.in</dd>
            </div>
            <div>
              <dt className="inline">Locale: </dt>
              <dd className="inline text-[var(--mw-ink)]">India · English</dd>
            </div>
          </dl>
        )}
      </header>

      {topSlot && <div className="pt-8">{topSlot}</div>}
      {afterLeadSlot && <div className="pt-8">{afterLeadSlot}</div>}

      {/* Main 12-col reader layout */}
      {!hideSections && page.sections.length > 0 && (
        <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Desktop sticky contents rail */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 no-print">
            <nav aria-label="On this page" className="space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[var(--mw-ink-subtle)] mb-3">
                On this page
              </p>
              <ul className="space-y-2 border-l border-[var(--mw-border)] pl-4">
                {page.sections.map((s) => (
                  <li key={s.anchor}>
                    <a
                      href={`#${s.anchor}`}
                      className="block text-[13.5px] leading-[1.45] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Mobile collapsible contents disclosure */}
          <details className="lg:hidden rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] px-4 py-3 no-print">
            <summary className="cursor-pointer text-[14px] font-medium text-[var(--mw-ink)]">
              On this page ({page.sections.length} sections)
            </summary>
            <ul className="mt-3 space-y-2 pl-2">
              {page.sections.map((s) => (
                <li key={s.anchor}>
                  <a
                    href={`#${s.anchor}`}
                    className="block py-1 text-[14px] text-[var(--mw-ink-muted)]"
                  >
                    {s.heading}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          {/* Reading column */}
          <article className="lg:col-span-9 max-w-[68ch] space-y-10">
            {page.sections.map((s) => (
              <section key={s.anchor} id={s.anchor} className="scroll-mt-28 space-y-3">
                <h2 className="text-[22px] sm:text-[26px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--mw-ink)]">
                  {s.heading}
                </h2>
                <p className="text-[16px] sm:text-[17px] leading-[1.68] text-[var(--mw-ink-muted)] whitespace-pre-line">
                  {s.body}
                </p>
              </section>
            ))}

            {isPolicy && (
              <div className="pt-8 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4 text-[13.5px] text-[var(--mw-ink-subtle)]">
                <span>
                  Questions about this policy?{" "}
                  <Link href="/help#contact" className="underline text-[var(--mw-ink)]">
                    Contact us
                  </Link>{" "}
                  or{" "}
                  <Link href="/help#grievance" className="underline text-[var(--mw-ink)]">
                    file a grievance
                  </Link>
                  .
                </span>
                <span className="hidden print:inline-flex items-center gap-1">
                  <Printer className="w-3.5 h-3.5" /> {page.canonical}
                </span>
              </div>
            )}
          </article>
        </div>
      )}

      {bottomSlot && <div className="pt-12">{bottomSlot}</div>}
    </div>
  );
}
