"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface EditorialFilmProps {
  /** Optional WebM source path (e.g. "/videos/meritwise-editorial.webm") */
  webmSrc?: string;
  /** Primary MP4 source path — defaults to existing optimized hero asset */
  mp4Src?: string;
  /** High-resolution poster image path */
  posterSrc?: string;
  /** Accessible label describing the editorial film */
  ariaLabel?: string;
}

/**
 * Sharp-edged native HTML5 editorial film styled as a living photograph
 * embedded in a luxury magazine cover.
 *
 * - Reserves strict 16:9 aspect ratio before loading (zero CLS).
 * - Automatically pauses outside the viewport via IntersectionObserver.
 * - Respects `prefers-reduced-motion` by displaying the static poster image.
 * - Minimal accessible pause/play control — zero browser timelines or branding.
 *
 * To swap in custom campaign files later, pass:
 *   webmSrc="/videos/meritwise-editorial.webm"
 *   mp4Src="/videos/meritwise-editorial.mp4"
 *   posterSrc="/images/meritwise-editorial-poster.webp"
 */
export function EditorialFilm({
  webmSrc,
  mp4Src = "/hero/hero-video.mp4",
  posterSrc = "/hero/hero-poster.jpg",
  ariaLabel = "MERITWISE editorial film",
}: EditorialFilmProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);

  // Detect prefers-reduced-motion once on mount and listen for changes
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setIsPlaying(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause when scrolled outside viewport; resume when visible (unless user paused)
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        setInView(visible);
      },
      { threshold: 0.15 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;

    if (inView && !userPaused) {
      const p = video.play();
      if (p !== undefined) {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [inView, userPaused, reducedMotion]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      setUserPaused(true);
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[16/9] overflow-hidden bg-[#191816]"
      role="region"
      aria-label={ariaLabel}
    >
      {reducedMotion ? (
        <img
          src={posterSrc}
          alt={ariaLabel}
          className="w-full h-full object-cover block"
        />
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={posterSrc}
          className="w-full h-full object-cover block"
          aria-label={ariaLabel}
        >
          {webmSrc && <source src={webmSrc} type="video/webm" />}
          <source src={mp4Src} type="video/mp4" />
        </video>
      )}

      {/* Minimal accessible pause / play control */}
      {!reducedMotion && (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? "Pause editorial video" : "Play editorial video"}
          aria-pressed={!isPlaying}
          className="absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center bg-[#111110]/55 hover:bg-[#111110]/78 text-[#FCFBF8] backdrop-blur-sm border border-white/15 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B49A62]"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" strokeWidth={1.85} />
          ) : (
            <Play className="w-3.5 h-3.5 ml-[1px]" strokeWidth={1.85} />
          )}
        </button>
      )}
    </div>
  );
}
