import Link from "next/link";
import { ArrowRight, Award, FileText, Play } from "lucide-react";
import { Bodoni_Moda } from "next/font/google";
import markGeometry from "@/lib/brand/mark-geometry.json";
import { MeritHeroInteractive } from "./MeritHeroInteractive";
import { EdgeNotifications } from "@/components/notifications/EdgeNotifications";
import "./merit-hero.css";

const heroWordmarkFont = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-hero-wordmark",
  display: "swap",
});

const WORDMARK_LETTERS = ["M", "E", "R", "I", "T", "W", "I", "S", "E"] as const;

/** Exact vector path of the golden upper accent extracted from official MERITWISE logo (mark-geometry.json). */
const LOGO_GOLD_ACCENT_PATH =
  "M 546.75 10.75 L 544.5 10.25 L 468.25 10.25 L 457.25 12.0 L 445.5 16.0 L 434.75 22.75 L 424.75 32.75 L 416.25 45.25 L 391.25 85.5 L 494.25 85.25 L 496.5 83.0 Z";

export function MeritHero() {
  return (
    <MeritHeroInteractive className={`mwBrandHero ${heroWordmarkFont.variable}`}>
      {/* Architectural ivory porcelain surface with subtle daylight wash, grain & embossed logo watermark */}
      <div className="mwHeroCanvas" aria-hidden="true">
        <div className="mwHeroDaylight" />
        <div className="mwHeroGrain" />
        <svg
          viewBox={markGeometry.viewBox}
          className="mwHeroEmbossedMark"
          focusable="false"
          aria-hidden="true"
        >
          <path d={markGeometry.bodySvgPath} />
          <path d={markGeometry.dotSvgPath} />
        </svg>
      </div>

      {/* Centered luxury brand installation */}
      <div className="mwBrandHeroInner">
        <p className="mwHeroLabel">COURSES &amp; CERTIFICATION</p>

        <h1
          id="mw-hero-title"
          aria-label="MERITWISE — Courses and Certification"
          className="mwWordmarkStage"
        >
          <span className="sr-only">MERITWISE.</span>
          <span className="mwWordmarkRow" aria-hidden="true">
            {WORDMARK_LETTERS.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                className="mwBronzeLetter"
                data-char={char}
                style={{ "--letter-idx": idx } as React.CSSProperties}
              >
                {char}
              </span>
            ))}
            <span className="mwGoldPeriod">
              <svg
                viewBox="382 2 178 96"
                className="mwGoldAccentSvg"
                focusable="false"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="mw-hero-gold-face" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F7E5B8" />
                    <stop offset="28%" stopColor="#DFC07D" />
                    <stop offset="56%" stopColor="#BD9953" />
                    <stop offset="82%" stopColor="#EAD298" />
                    <stop offset="100%" stopColor="#A6803A" />
                  </linearGradient>
                  <linearGradient id="mw-hero-gold-edge" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9B7732" />
                    <stop offset="100%" stopColor="#6B501C" />
                  </linearGradient>
                  <linearGradient id="mw-hero-gold-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFF8E2" stopOpacity="0" />
                    <stop offset="50%" stopColor="#FFF8E2" stopOpacity="0.82" />
                    <stop offset="100%" stopColor="#FFF8E2" stopOpacity="0" />
                  </linearGradient>
                  <clipPath id="mw-hero-gold-clip">
                    <path d={LOGO_GOLD_ACCENT_PATH} />
                  </clipPath>
                </defs>

                {/* Extruded 3D thickness layers */}
                <path
                  d={LOGO_GOLD_ACCENT_PATH}
                  transform="translate(5.5 7)"
                  fill="rgba(53, 44, 36, 0.2)"
                />
                <path
                  d={LOGO_GOLD_ACCENT_PATH}
                  transform="translate(3.6 4.6)"
                  fill="url(#mw-hero-gold-edge)"
                />
                <path
                  d={LOGO_GOLD_ACCENT_PATH}
                  transform="translate(1.8 2.3)"
                  fill="#8C6B2D"
                />

                {/* Primary brushed champagne-gold bevelled face */}
                <path
                  d={LOGO_GOLD_ACCENT_PATH}
                  fill="url(#mw-hero-gold-face)"
                  stroke="#FFF2CF"
                  strokeWidth="1.2"
                  strokeOpacity="0.72"
                  strokeLinejoin="round"
                />

                {/* Directional metallic sheen clipped strictly to the official logo silhouette */}
                <g clipPath="url(#mw-hero-gold-clip)">
                  <rect
                    x="330"
                    y="-10"
                    width="58"
                    height="120"
                    fill="url(#mw-hero-gold-sheen)"
                    transform="skewX(-24)"
                    className="mwGoldAccentGlint"
                  />
                </g>
              </svg>
            </span>
          </span>
          <span className="mwWordmarkSheen" aria-hidden="true" />
        </h1>

        <p className="mwHeroDesc">
          Structured, self-paced courses designed to build lasting understanding across
          technology, engineering, and business. Study with curated learning materials, complete
          graded assessments when you are ready, and earn permanent, independently verifiable
          certificates.
        </p>

        <div className="mwHeroCtaWrap">
          <Link href="/courses" className="mwHeroCta">
            <span className="mwHeroCtaLabel">Explore courses</span>
            <span className="mwHeroCtaDisc" aria-hidden="true">
              <ArrowRight className="mwHeroCtaArrow" strokeWidth={1.9} />
            </span>
          </Link>
        </div>

        {/* Minimal hairline-separated feature strip */}
        <ul className="mwHeroFeatures" aria-label="Course highlights">
          <li className="mwHeroFeatureItem">
            <Play className="mwHeroFeatureIcon" strokeWidth={1.55} aria-hidden="true" />
            <span>Self-paced learning</span>
          </li>
          <li className="mwHeroFeatureSep" aria-hidden="true" />
          <li className="mwHeroFeatureItem">
            <FileText className="mwHeroFeatureIcon" strokeWidth={1.55} aria-hidden="true" />
            <span>Course materials</span>
          </li>
          <li className="mwHeroFeatureSep" aria-hidden="true" />
          <li className="mwHeroFeatureItem">
            <Award className="mwHeroFeatureIcon" strokeWidth={1.55} aria-hidden="true" />
            <span>Verifiable certificates</span>
          </li>
        </ul>
      </div>

      {/* Edge updates rail scoped strictly inside the hero section */}
      <EdgeNotifications />
    </MeritHeroInteractive>
  );
}
