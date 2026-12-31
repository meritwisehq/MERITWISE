import type { Metadata, Viewport } from "next";
import { Inter_Tight, Instrument_Serif, Bodoni_Moda, Playfair_Display } from "next/font/google";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GlassDock } from "@/components/glass/GlassDock";
import { LiquidGlassFilters } from "@/components/glass/LiquidGlassFilters";
import { MainFrame } from "@/components/layout/MainFrame";
import { CookieConsentProvider } from "@/components/public/CookieConsentProvider";
import { ScrollProgressRail } from "@/components/motion/ScrollProgressRail";
import { EdgeNotifications } from "@/components/notifications/EdgeNotifications";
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
  alternates: { canonical: "/" },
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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
};

// Default to light theme on first visit; respect explicit user preference thereafter.
const themeInitScript = `
(function(){try{
  var p = localStorage.getItem('mw-theme') || 'light';
  var d = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var r = p === 'system' ? (d ? 'dark' : 'light') : p;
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
      </head>
      <body className="antialiased bg-[var(--mw-bg)] text-[var(--mw-ink)]">
        <LiquidGlassFilters />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider>
          <CookieConsentProvider>
            <ScrollProgressRail />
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
