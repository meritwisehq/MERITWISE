import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Playfair_Display } from "next/font/google";
import "./merit-hero.css";

const heroSerif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-hero-serif",
  display: "swap",
});

export function MeritHero() {
  return (
    <section
      className={`mwHeroSection ${heroSerif.variable}`}
      aria-labelledby="mw-hero-title"
    >
      {/* Seamless full-bleed photographic layer — exact approved learner photograph */}
      <div className="mwHeroPhotoLayer" aria-hidden="true">
        <Image
          src="/images/hero/meritwise-learner-v2.webp"
          alt=""
          width={1344}
          height={756}
          priority
          sizes="(min-width: 768px) 100vw, 1px"
          className="mwHeroPhoto mwHeroPhotoLight mwHeroPhotoDesktop"
        />
        <Image
          src="/images/hero/meritwise-learner-v2-mobile.webp"
          alt=""
          width={804}
          height={756}
          priority
          sizes="(max-width: 767px) 100vw, 1px"
          className="mwHeroPhoto mwHeroPhotoLight mwHeroPhotoMobile"
        />
        <Image
          src="/images/hero/meritwise-learner-dark.webp"
          alt=""
          width={1344}
          height={756}
          loading="eager"
          decoding="async"
          sizes="100vw"
          className="mwHeroPhoto mwHeroPhotoDark"
        />
      </div>

      {/* Editorial headline, concise description & single primary CTA */}
      <div className="mwHeroInner">
        <div className="mwHeroCopy">
          <h1 id="mw-hero-title" className="mwHeroTitle">
            <span className="mwHeroTitleLine">Online courses.</span>
            <span className="mwHeroTitleLine">
              At <em className="mwHeroItalic">your pace</em>
              <span className="mwHeroDot">.</span>
            </span>
          </h1>

          <p className="mwHeroDesc">
            Learn with video lessons and notes. Pass the final assessment to earn a verifiable
            certificate.
          </p>

          <div className="mwHeroActions">
            <Link href="/courses" className="mwHeroPrimaryCta">
              <span>Explore courses</span>
              <ArrowRight className="mwHeroArrow" strokeWidth={1.65} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
