import type { Metadata, Viewport } from "next";
import { Inter_Tight, Instrument_Serif, Bodoni_Moda, Playfair_Display } from "next/font/google";
import { BRAND, OPERATOR_ORIGIN, PRODUCTION_ORIGIN } from "@/lib/constants";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GlassDock } from "@/components/glass/GlassDock";
import { LiquidGlassFilters } from "@/components/glass/LiquidGlassFilters";
import { MainFrame } from "@/components/layout/MainFrame";
import { CookieConsentProvider } from "@/components/public/CookieConsentProvider";
import { ScrollProgressRail } from "@/components/motion/ScrollProgressRail";
import { EdgeNotifications } from "@/components/notifications/EdgeNotifications";
import { MaintenanceBanner } from "@/components/layout/MaintenanceBanner";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bodoni-moda",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(PRODUCTION_ORIGIN),
  title: {
    default: "MERITWISE — A Product of AXIOMIS TECHNOLOGIES",
    template: "%s | MERITWISE",
  },
  description:
    "MERITWISE is a digital learning and professional certification platform owned and operated by AXIOMIS TECHNOLOGIES. One-time paid courses with included assessments and verifiable credentials.",
  applicationName: "MERITWISE",
  authors: [{ name: BRAND.operator, url: OPERATOR_ORIGIN }],
  creator: BRAND.operator,
  publisher: BRAND.operator,
  keywords: [
    "MERITWISE",
    "AXIOMIS TECHNOLOGIES",
    "online certification courses India",
    "verifiable digital certificates",
    "QR verifiable credentials",
    "self-paced professional courses",
    "skill assessment certification",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "48x48" },
      { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/brand/icon-96.png", type: "image/png", sizes: "96x96" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: PRODUCTION_ORIGIN,
    siteName: "MERITWISE",
    title: "MERITWISE — A Product of AXIOMIS TECHNOLOGIES",
    description:
      "All-inclusive professional certification courses with structured curriculum, assessments, and verifiable credentials.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MERITWISE — A Product of AXIOMIS TECHNOLOGIES",
    description:
      "All-inclusive professional certification courses with structured curriculum, assessments, and verifiable credentials.",
  },
};

const rootJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${PRODUCTION_ORIGIN}/#organization`,
      name: BRAND.name,
      url: PRODUCTION_ORIGIN,
      logo: `${PRODUCTION_ORIGIN}/brand/icon-512.png`,
      email: "support@meritwise.in",
      parentOrganization: {
        "@type": "Organization",
        name: BRAND.operator,
        url: OPERATOR_ORIGIN,
      },
      areaServed: {
        "@type": "Country",
        name: "India",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${PRODUCTION_ORIGIN}/#website`,
      url: PRODUCTION_ORIGIN,
      name: BRAND.name,
      description: BRAND.description,
      inLanguage: "en-IN",
      publisher: { "@id": `${PRODUCTION_ORIGIN}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${PRODUCTION_ORIGIN}/courses?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
};

// Default to light theme; only light and dark modes are supported.
const themeInitScript = `
(function(){try{
  var p = localStorage.getItem('mw-theme');
  var r = p === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', r);
}catch(e){}})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${interTight.variable} ${instrumentSerif.variable} ${bodoniModa.variable} ${playfairDisplay.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootJsonLd) }}
        />
      </head>
      <body className="antialiased bg-[var(--mw-bg)] text-[var(--mw-ink)]">
        <LiquidGlassFilters />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider>
          <CookieConsentProvider>
            <ScrollProgressRail />
            <MaintenanceBanner />
            <SiteHeader />
            <MainFrame>{children}</MainFrame>
            <SiteFooter />
            <GlassDock />
            <EdgeNotifications />
          </CookieConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
