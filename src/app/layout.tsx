import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { GlassDock } from "@/components/glass/GlassDock";
import { LiquidGlassFilters } from "@/components/glass/LiquidGlassFilters";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(PRODUCTION_ORIGIN),
  title: {
    default: "MERITWISE — Learn freely. Earn your merit.",
    template: "%s | MERITWISE",
  },
  description:
    "Self-paced online learning is always free on MERITWISE. Optional verified certification assessments with permanent QR-verifiable certificates for learners in India.",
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
    title: "MERITWISE — Learn freely. Earn your merit.",
    description:
      "Free self-paced learning with optional verified assessments and permanent Certificates of Completion.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F5EF" },
    { media: "(prefers-color-scheme: dark)", color: "#101011" },
  ],
};

// Synchronous pre-hydration script to eliminate dark/light flash
const themeInitScript = `
(function(){try{
  var p = localStorage.getItem('mw-theme') || 'system';
  var d = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var r = p === 'system' ? (d ? 'dark' : 'light') : p;
  document.documentElement.setAttribute('data-theme', r);
}catch(e){}})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={`${inter.variable} ${newsreader.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="mw-canvas-ambient antialiased">
        <LiquidGlassFilters />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeProvider>
          <SiteHeader />
          <main id="main-content" className="min-h-[calc(100svh-160px)]">
            {children}
          </main>
          <SiteFooter />
          <GlassDock />
        </ThemeProvider>
      </body>
    </html>
  );
}
