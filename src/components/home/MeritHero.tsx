import Image from "next/image";
import Link from "next/link";
import { MeritHeroTilt } from "./MeritHeroTilt";
import "./merit-hero.css";

export function MeritHero() {
  return (
    <section className="mwHeroSection" aria-labelledby="mw-hero-title">
      <div className="mwHeroInner">
        <div className="mwHeroCopy">
          <div className="mwHeroEyebrow">Self-paced courses</div>
          <h1 id="mw-hero-title" className="mwHeroTitle">
            <span className="mwHeroTitleLine">Learn smarter.</span>
            <span className="mwHeroTitleLine">
              Achieve <em className="mwHeroItalic">more</em>
              <span className="mwHeroDot">.</span>
            </span>
          </h1>
          <p className="mwHeroDesc">
            Build practical skills with video lessons and guided notes. Pass the final assessment to
            earn a verifiable certificate.
          </p>
          <div className="mwHeroActions">
            <Link href="/courses" className="mwHeroPrimaryCta">
              <span>Explore courses</span>
              <span aria-hidden="true" className="mwHeroArrow">
                →
              </span>
            </Link>
            <Link href="/how-it-works" className="mwHeroSecondaryCta">
              How it works
            </Link>
          </div>
          <p className="mwHeroMicro">
            One payment covers the course, assessment and certificate.
          </p>
        </div>

        <MeritHeroTilt>
          <Image
            className="mwHeroArt mwHeroArtLight"
            src="/meritwise-book.png"
            alt=""
            width={1254}
            height={1254}
            sizes="(max-width: 767px) 90vw, (min-width: 1540px) 720px, 48vw"
            priority
          />
          <Image
            className="mwHeroArt mwHeroArtDark"
            src="/meritwise-book-dark.png"
            alt=""
            width={1254}
            height={1254}
            sizes="(max-width: 767px) 90vw, (min-width: 1540px) 720px, 48vw"
            loading="eager"
            decoding="async"
          />
        </MeritHeroTilt>
      </div>
    </section>
  );
}
