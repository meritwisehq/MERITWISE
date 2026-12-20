import React from "react";
import Link from "next/link";
import { BRAND_FOOTER, getPolicyDirectory } from "@/lib/content/public-pages";
import { getPublishedCourses } from "@/lib/data/catalogue-source";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Sitemap",
  description: "Directory of all public pages, policies, and published courses on MERITWISE.",
  alternates: { canonical: "/sitemap" },
};

export default async function HtmlSitemapPage() {
  const [{ courses }, policyGroups] = await Promise.all([
    getPublishedCourses(),
    Promise.resolve(getPolicyDirectory()),
  ]);

  return (
    <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="max-w-[68ch] space-y-3 pb-6 border-b border-[var(--mw-border)]">
        <p className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Directory
        </p>
        <h1 className="font-editorial text-[38px] sm:text-[52px] leading-[1.06] text-[var(--mw-ink)]">
          Sitemap
        </h1>
        <p className="text-[16.5px] text-[var(--mw-ink-muted)]">
          Public destinations across MERITWISE, operated by AXIOMIS TECHNOLOGIES.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {Object.entries(BRAND_FOOTER.groups)
          .filter(([name]) => name !== "Utilities")
          .map(([group, links]) => (
            <section key={group} className="space-y-3">
              <h2 className="text-[14px] font-semibold text-[var(--mw-ink)]">{group}</h2>
              <ul className="space-y-2 text-[14px] text-[var(--mw-ink-muted)]">
                {Object.entries(links).map(([label, href]) => (
                  <li key={href}>
                    {href.startsWith("http") ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4"
                      >
                        {label}
                      </a>
                    ) : (
                      <Link href={href} className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
                        {label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>

      {courses.length > 0 && (
        <section className="space-y-4 pt-8 border-t border-[var(--mw-border)]">
          <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Published courses</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-[14.5px] text-[var(--mw-ink-muted)]">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/course/${c.slug}`} className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-6 pt-8 border-t border-[var(--mw-border)]">
        <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Legal &amp; policy documents</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {policyGroups.map((g) => (
            <div key={g.group} className="space-y-2.5">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
                {g.group}
              </h3>
              <ul className="space-y-2 text-[14px] text-[var(--mw-ink-muted)]">
                {g.docs.map((d) => (
                  <li key={d.route}>
                    <Link href={d.route} className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
                      {d.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
