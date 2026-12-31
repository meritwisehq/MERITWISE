"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X, ShieldCheck } from "lucide-react";

/**
 * Sample demonstration certificate matching the official MERITWISE A4
 * landscape archival template (`src/lib/domain/credentials.ts`).
 * Contains zero real learner data.
 */
const SAMPLE_CERT = {
  recipientName: "Aarav Mehta",
  courseTitle: "Foundations of Generative AI",
  classification: "Distinction",
  issuedDate: "24 December 2026",
  credentialCode: "MW-DEMO-2026-0001",
  skills: ["Prompt Engineering", "LLM Systems", "RAG Architecture", "Evaluation"],
};

interface PeelGeometry {
  /** Fold distance along bottom-right corner edges (px) */
  d: number;
  /** Subtle directional tilt bias (-0.22 .. +0.22) driven by pointer */
  tilt: number;
}

const INTRO_SESSION_KEY = "mw-peel-intro-seen";
const REST_DESKTOP = 126;
const REST_TABLET = 100;
const REST_MOBILE = 74;
const HOVER_LIFT_DESKTOP = 212;
const OPEN_DRAG_THRESHOLD = 272;
const MAX_DRAG_D = 400;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function getRestingSize(width: number) {
  if (width < 640) return REST_MOBILE;
  if (width < 1024) return REST_TABLET;
  return REST_DESKTOP;
}

// Precomputed fine guilloché tick marks for the embossed champagne-gold seal
const SEAL_TICKS = Array.from({ length: 48 }, (_, i) => {
  const angle = (i * 360) / 48;
  const rad = (angle * Math.PI) / 180;
  const r1 = i % 2 === 0 ? 41.5 : 43;
  const r2 = 46;
  return {
    x1: (50 + r1 * Math.cos(rad)).toFixed(2),
    y1: (50 + r1 * Math.sin(rad)).toFixed(2),
    x2: (50 + r2 * Math.cos(rad)).toFixed(2),
    y2: (50 + r2 * Math.sin(rad)).toFixed(2),
    major: i % 4 === 0,
  };
});

/**
 * Embossed champagne-gold certificate seal with dynamic metallic sheen
 * responding directly to the peel lift and tilt angle.
 */
function EmbossedGoldSeal({
  lightShift,
  uid,
}: {
  lightShift: number;
  uid: string;
}) {
  const gradId = `mw-seal-metal-${uid}`;
  const sheenId = `mw-seal-sheen-${uid}`;
  const x1 = clamp(10 + lightShift * 42, 0, 55);
  const x2 = clamp(90 + lightShift * 28, 65, 100);

  return (
    <div
      aria-hidden="true"
      className="relative w-[78px] h-[78px] sm:w-[88px] sm:h-[88px] flex items-center justify-center pointer-events-none select-none"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={gradId} x1={`${x1}%`} y1="8%" x2={`${x2}%`} y2="92%">
            <stop offset="0%" stopColor="#9C7A36" />
            <stop offset="28%" stopColor="#DFC689" />
            <stop offset="50%" stopColor="#F5E8C4" />
            <stop offset="72%" stopColor="#C4A056" />
            <stop offset="100%" stopColor="#8F6E2E" />
          </linearGradient>
          <radialGradient id={sheenId} cx={`${clamp(34 + lightShift * 26, 15, 72)}%`} cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="48%" stopColor="#F0E4C3" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D7C390" stopOpacity="0.06" />
          </radialGradient>
        </defs>

        {/* Blind-debossed paper depression ring */}
        <circle
          cx="50"
          cy="50"
          r="48.5"
          fill={`url(#${sheenId})`}
          stroke="rgba(17,17,16,0.08)"
          strokeWidth="0.6"
        />

        {/* Outer metallic champagne-gold ring */}
        <circle
          cx="50"
          cy="50"
          r="46.8"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="1.25"
        />

        {/* Micro-knurled guilloché border */}
        {SEAL_TICKS.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={`url(#${gradId})`}
            strokeWidth={t.major ? "0.85" : "0.5"}
            strokeOpacity={t.major ? "0.9" : "0.55"}
          />
        ))}

        {/* Inner double engraved ring */}
        <circle
          cx="50"
          cy="50"
          r="38.5"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="0.7"
          strokeOpacity="0.85"
        />
        <circle
          cx="50"
          cy="50"
          r="35.5"
          fill="none"
          stroke="rgba(138,105,47,0.28)"
          strokeWidth="0.45"
        />
      </svg>

      {/* Authentic all-gold MERITWISE monogram centered inside the embossed medallion */}
      <img
        src="/brand/logo-gold.webp"
        alt=""
        aria-hidden="true"
        className="absolute w-[34px] sm:w-[38px] h-auto object-contain opacity-[0.94] drop-shadow-[0_0.75px_0.75px_rgba(120,90,34,0.22)]"
      />
    </div>
  );
}

/**
 * Authentic MERITWISE printed archival certificate surface modeled directly on
 * `src/lib/domain/credentials.ts`.
 */
function MeritwiseCertificateSheet({
  mode,
  lightShift = 0,
  uid = "cert",
}: {
  mode: "corner" | "modal";
  lightShift?: number;
  uid?: string;
}) {
  if (mode === "corner") {
    return (
      <div
        className="w-full h-full relative overflow-hidden"
        style={{
          background:
            "linear-gradient(225deg, #FBF9F5 0%, #F8F5EE 60%, #F2EFE7 100%)",
        }}
      >
        {/* Fine uncoated archival cotton fiber texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.26] mix-blend-multiply pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(30,26,20,0.06) 0.55px, transparent 0.55px), radial-gradient(rgba(138,105,47,0.04) 0.5px, transparent 0.5px)",
            backgroundSize: "11px 11px, 7px 7px",
            backgroundPosition: "0 0, 3px 4px",
          }}
        />

        {/* Printed outer hairline rule echoing the official A4 PDF frame */}
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "0.95px solid rgba(189, 153, 83, 0.72)",
            borderBottom: "0.95px solid rgba(189, 153, 83, 0.72)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[24px] bottom-[24px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "0.55px solid rgba(17, 17, 16, 0.11)",
            borderBottom: "0.55px solid rgba(17, 17, 16, 0.11)",
          }}
        />

        {/* Foil-stamped champagne-gold corner L-rule (first visible discovery) */}
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] w-[104px] h-[2px]"
          style={{
            background: `linear-gradient(270deg, #AE8A42 0%, #EAD49A ${clamp(38 + lightShift * 26, 22, 68)}%, rgba(189,153,83,0.16) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] w-[2px] h-[92px]"
          style={{
            background: `linear-gradient(0deg, #AE8A42 0%, #EAD49A ${clamp(38 + lightShift * 26, 22, 68)}%, rgba(189,153,83,0.16) 100%)`,
          }}
        />

        {/* Embossed metallic champagne-gold seal reacting dynamically to peel light */}
        <div className="absolute right-[38px] bottom-[40px]">
          <EmbossedGoldSeal lightShift={lightShift} uid={uid} />
        </div>

        {/* Printed verification line exposed smoothly as the corner peels further */}
        <div className="absolute right-[144px] bottom-[58px] text-right select-none whitespace-nowrap">
          <p className="text-[7px] font-semibold uppercase tracking-[0.24em] text-[#8A692F]/85 leading-none">
            Certificate of Completion
          </p>
          <p className="mt-1.5 font-mono text-[8px] tracking-[0.12em] text-[#2A2620]/70 leading-none">
            {SAMPLE_CERT.credentialCode}
          </p>
        </div>

        {/* Whisper-soft gold monogram watermark matching the A4 PDF */}
        <img
          src="/brand/logo-gold.webp"
          alt=""
          aria-hidden="true"
          className="absolute right-[122px] bottom-[124px] w-[190px] h-auto object-contain opacity-[0.045] pointer-events-none select-none"
        />
      </div>
    );
  }

  return (
    <div
      className="relative w-full aspect-[1.414/1] overflow-hidden rounded-[3px] sm:rounded-[5px] text-[#111111] shadow-[0_42px_100px_-30px_rgba(0,0,0,0.48)]"
      style={{
        background:
          "linear-gradient(155deg, #FCFBF8 0%, #F8F5EE 58%, #F2EFE7 100%)",
      }}
    >
      {/* Heavyweight archival cotton paper grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.26] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(rgba(80,70,52,0.07) 0.6px, transparent 0.6px)",
          backgroundSize: "12px 12px",
        }}
      />

      {/* Oversized subtle gold watermark matching `credentials.ts` */}
      <img
        src="/brand/logo-gold.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-10 bottom-12 w-[48%] max-w-[380px] opacity-[0.045]"
      />

      {/* Double archival hairline framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[12px] sm:inset-[18px] border border-[#BD9953]/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[16px] sm:inset-[23px] border border-[#111111]/[0.07]"
      />

      <div className="relative z-10 h-full flex flex-col justify-between p-7 sm:p-11 md:p-14">
        <div className="space-y-5 sm:space-y-7">
          <div className="relative h-px w-full bg-[#DFDDD4]">
            <div
              className="absolute left-0 top-[-1px] h-[2.5px] w-16 sm:w-24"
              style={{
                background:
                  "linear-gradient(90deg, #B58F46 0%, #E2C686 65%, #BD9953 100%)",
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src="/brand/logo-gold.webp"
                alt="MERITWISE"
                className="h-[22px] sm:h-[28px] w-auto object-contain"
              />
              <span className="text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.18em] text-[#111111]">
                MERITWISE
              </span>
            </div>
            <span className="text-[8px] sm:text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#8A692F] text-right">
              Certificate of Completion
            </span>
          </div>
        </div>

        <div className="space-y-2.5 sm:space-y-4 my-auto py-3">
          <p className="text-[10px] sm:text-[12.5px] text-[#5F5D57] tracking-[0.02em]">
            This certifies that
          </p>
          <p
            className="font-wordmark font-semibold tracking-[-0.025em] leading-[1.04] text-[#111111]"
            style={{ fontSize: "clamp(1.6rem, 4.1vw, 3.25rem)" }}
          >
            {SAMPLE_CERT.recipientName}
          </p>
          <div className="h-[1.5px] w-16 sm:w-24 bg-[#BD9953]" />
          <p className="text-[10px] sm:text-[12.5px] text-[#5F5D57] pt-0.5">
            has completed the required curriculum and passed the assessment for
          </p>
          <p
            className="font-semibold tracking-[-0.02em] leading-[1.15] text-[#111111]"
            style={{ fontSize: "clamp(1rem, 2.25vw, 1.75rem)" }}
          >
            {SAMPLE_CERT.courseTitle}
          </p>
          <p className="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A692F]">
            Awarded with {SAMPLE_CERT.classification}
          </p>
          <p className="hidden sm:block text-[10px] font-editorial text-[#5F5D57] tracking-[0.03em]">
            {SAMPLE_CERT.skills.join("  ·  ")}
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <div className="h-px w-full bg-[#DFDDD4]" />
          <div className="grid grid-cols-12 gap-3 items-end">
            <div className="col-span-5 sm:col-span-4 space-y-2">
              <div>
                <p className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.16em] text-[#8A692F]">
                  Issued
                </p>
                <p className="text-[9px] sm:text-[11.5px] text-[#111111]">
                  {SAMPLE_CERT.issuedDate}
                </p>
              </div>
              <div>
                <p className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-[0.16em] text-[#8A692F]">
                  Sample ID
                </p>
                <p className="font-mono text-[8.5px] sm:text-[11px] font-semibold text-[#111111]">
                  {SAMPLE_CERT.credentialCode}
                </p>
              </div>
            </div>

            <div className="col-span-4 sm:col-span-5 space-y-1">
              <div className="h-px w-24 sm:w-40 bg-[#111111]/25" />
              <p className="text-[9px] sm:text-[11px] font-semibold text-[#111111]">
                Academic Board
              </p>
              <p className="text-[7.5px] sm:text-[9px] uppercase tracking-[0.12em] text-[#5F5D57]">
                AXIOMIS TECHNOLOGIES
              </p>
            </div>

            <div className="col-span-3 flex flex-col items-end gap-1">
              <div className="inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-[#BD9953]/70 bg-[#FAF7F0]">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#8A692F]" strokeWidth={1.6} />
              </div>
              <span className="text-[6.5px] sm:text-[7.5px] font-semibold uppercase tracking-[0.16em] text-[#8A692F]">
                Sample Preview
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Final craftsmanship refinement: continuous bottom-right magazine-cover curl.
 *
 * - Exact hero ivory match (#F8F6F0 light / #0A0A09 dark) with zero yellow tint
 * - Variable-radius smooth cylindrical curvature (no straight crease or rigid triangle)
 * - Embossed champagne-gold seal with dynamic metallic sheen linked to peel geometry
 * - Subtle one-time 1.8s introductory lift on first load, then fully idle
 * - Book-leaf page-turn reveal on click/tap/completed drag (no modal pop feel)
 */
export function HeroCertificatePeel() {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();

  const [restSize, setRestSize] = useState(REST_DESKTOP);
  const [geom, setGeom] = useState<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.03 });
  const [isDragging, setIsDragging] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const targetRef = useRef<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.03 });
  const currentRef = useRef<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.03 });
  const velRef = useRef<PeelGeometry>({ d: 0, tilt: 0 });
  const rafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const hoveredRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({
    x: 0,
    y: 0,
    moved: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const startSpring = useCallback(() => {
    if (prefersReducedMotion) {
      currentRef.current = { ...targetRef.current };
      velRef.current = { d: 0, tilt: 0 };
      setGeom({ ...targetRef.current });
      return;
    }
    if (rafRef.current !== null) return;

    let lastTime = performance.now();
    const stiffness = 152;
    const damping = 23;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const cur = currentRef.current;
      const tgt = targetRef.current;
      const vel = velRef.current;

      const forceD = (tgt.d - cur.d) * stiffness;
      const forceT = (tgt.tilt - cur.tilt) * (stiffness * 0.85);

      vel.d = (vel.d + forceD * dt) * Math.exp(-damping * dt);
      vel.tilt = (vel.tilt + forceT * dt) * Math.exp(-damping * dt);

      cur.d += vel.d * dt;
      cur.tilt += vel.tilt * dt;

      setGeom({ d: cur.d, tilt: cur.tilt });

      const settled =
        Math.abs(tgt.d - cur.d) < 0.18 &&
        Math.abs(vel.d) < 0.32 &&
        Math.abs(tgt.tilt - cur.tilt) < 0.002 &&
        Math.abs(vel.tilt) < 0.004;

      if (settled) {
        currentRef.current = { ...tgt };
        velRef.current = { d: 0, tilt: 0 };
        setGeom({ ...tgt });
        rafRef.current = null;
      } else {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [prefersReducedMotion]);

  // Responsive resting fold size
  useEffect(() => {
    const updateSize = () => {
      const next = getRestingSize(window.innerWidth);
      setRestSize(next);
      if (!draggingRef.current && !hoveredRef.current) {
        targetRef.current = { d: next, tilt: 0.03 };
        currentRef.current = { d: next, tilt: 0.03 };
        velRef.current = { d: 0, tilt: 0 };
        setGeom({ d: next, tilt: 0.03 });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // One-time subtle introductory lift (~1.8s total) after hero loads, then completely idle
  useEffect(() => {
    if (prefersReducedMotion) return;
    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === "1") return;
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      return;
    }

    const liftTimer = window.setTimeout(() => {
      if (draggingRef.current || hoveredRef.current) return;
      const base = getRestingSize(window.innerWidth);
      targetRef.current = { d: base * 1.38, tilt: 0.065 };
      startSpring();
    }, 950);

    const settleTimer = window.setTimeout(() => {
      if (draggingRef.current || hoveredRef.current) return;
      const base = getRestingSize(window.innerWidth);
      targetRef.current = { d: base, tilt: 0.03 };
      startSpring();
    }, 1850);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(settleTimer);
    };
  }, [prefersReducedMotion, startSpring]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || draggingRef.current) return;
    hoveredRef.current = true;
    const lift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.52;
    targetRef.current = { d: lift, tilt: 0.055 };
    startSpring();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lx = Math.max(0, rect.right - e.clientX);
    const ly = Math.max(0, rect.bottom - e.clientY);

    if (draggingRef.current) {
      const movedDist = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      );
      if (movedDist > 6) dragStartRef.current.moved = true;

      const rawDist = (lx + ly) * 0.74;
      const resisted =
        rawDist <= OPEN_DRAG_THRESHOLD
          ? rawDist
          : OPEN_DRAG_THRESHOLD + (rawDist - OPEN_DRAG_THRESHOLD) * 0.4;
      const d = clamp(resisted, restSize * 0.78, MAX_DRAG_D);
      const tilt = clamp(((ly - lx) / Math.max(120, lx + ly)) * 0.32, -0.2, 0.22);

      targetRef.current = { d, tilt };
      startSpring();
      return;
    }

    if (e.pointerType === "mouse") {
      hoveredRef.current = true;
      const baseLift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.52;
      const distBoost = clamp((lx + ly) * 0.14, 0, 36);
      const tilt = clamp(((ly - lx) / Math.max(140, lx + ly)) * 0.22, -0.14, 0.18);
      targetRef.current = { d: baseLift + distBoost, tilt };
      startSpring();
    }
  };

  const handlePointerLeave = () => {
    hoveredRef.current = false;
    if (draggingRef.current) return;
    targetRef.current = { d: restSize, tilt: 0.03 };
    startSpring();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // capture already released
    }
    draggingRef.current = false;
    setIsDragging(false);

    const wasClick = !dragStartRef.current.moved;
    const pulledPastThreshold = targetRef.current.d >= OPEN_DRAG_THRESHOLD;

    if (wasClick || pulledPastThreshold) {
      setModalOpen(true);
    }

    targetRef.current = { d: restSize, tilt: 0.03 };
    startSpring();
  };

  // --- Variable-radius cylindrical paper-curl geometry (bottom-right anchor) ---
  const W = 460;
  const H = 460;
  const { d, tilt } = geom;

  // Dynamic metallic light factor (0 at rest, up to ~1 when dragged/lifted)
  const lightShift = clamp((d - restSize) / Math.max(1, 200), -0.1, 1);

  const rightAnchorY = clamp(d * (1 + tilt * 0.8), 52, H - 36);
  const bottomAnchorX = clamp(d * (1 - tilt * 0.8), 52, W - 36);

  const Rx = W;
  const Ry = H - rightAnchorY;
  const Bx = W - bottomAnchorX;
  const By = H;

  // Variable-radius spine curve: tighter curve near the bottom, softer wide roll higher up
  const midX = (Rx + Bx) * 0.5;
  const midY = (Ry + By) * 0.5;
  const belly = clamp(d * 0.16, 8, 42);
  const spineC1X = Rx - bottomAnchorX * 0.15 - belly * 0.48;
  const spineC1Y = Ry + rightAnchorY * 0.28 - belly * 0.2;
  const spineC2X = Bx + bottomAnchorX * 0.3 - belly * 0.18;
  const spineC2Y = By - rightAnchorY * 0.14 - belly * 0.52;

  // Rounded rolled tip pulled gently inward by bending stiffness
  const tipTension = 0.83;
  const tipX = clamp(W - bottomAnchorX * tipTension - belly * 0.28, 22, W - 36);
  const tipY = clamp(H - rightAnchorY * tipTension - belly * 0.28, 22, H - 36);

  // Asymmetric variable-radius outer lip curves
  const rightEdgeC1X = Rx - bottomAnchorX * 0.32;
  const rightEdgeC1Y = Ry + rightAnchorY * 0.05 - belly * 0.16;
  const rightEdgeC2X = tipX + bottomAnchorX * 0.38;
  const rightEdgeC2Y = tipY - rightAnchorY * 0.09;

  const bottomEdgeC1X = Bx - bottomAnchorX * 0.05 - belly * 0.16;
  const bottomEdgeC1Y = By - rightAnchorY * 0.32;
  const bottomEdgeC2X = tipX - bottomAnchorX * 0.09;
  const bottomEdgeC2Y = tipY + rightAnchorY * 0.38;

  const cutoutPath = [
    `M ${W} ${H}`,
    `L ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    "Z",
  ].join(" ");

  const flapPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    `C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  // Tightly controlled directional shadow hugging the lifted curl
  const s = clamp(d * 0.068, 4.5, 19);
  const flapShadowPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${(spineC1X - s * 0.22).toFixed(1)} ${(spineC1Y - s * 0.22).toFixed(1)} ${(spineC2X - s * 0.22).toFixed(1)} ${(spineC2Y - s * 0.22).toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${(bottomEdgeC1X - s * 0.85).toFixed(1)} ${(bottomEdgeC1Y - s * 0.3).toFixed(1)} ${(bottomEdgeC2X - s * 1.02).toFixed(1)} ${(bottomEdgeC2Y - s * 0.5).toFixed(1)} ${(tipX - s * 0.9).toFixed(1)} ${(tipY - s * 0.68).toFixed(1)}`,
    `C ${(rightEdgeC2X - s * 0.5).toFixed(1)} ${(rightEdgeC2Y - s * 1.02).toFixed(1)} ${(rightEdgeC1X - s * 0.3).toFixed(1)} ${(rightEdgeC1Y - s * 0.85).toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  const clipId = `mw-peel-cutout-${uid}`;
  const shadowSoftId = `mw-peel-shadow-soft-${uid}`;
  const shadowContactId = `mw-peel-shadow-contact-${uid}`;
  const innerAoId = `mw-peel-inner-ao-${uid}`;
  const paperLightGradId = `mw-peel-paper-light-${uid}`;
  const paperDarkGradId = `mw-peel-paper-dark-${uid}`;

  const hitSize = Math.max(restSize + 36, geom.d + 28);

  return (
    <>
      <div
        ref={containerRef}
        className="pointer-events-none absolute bottom-0 right-0 z-20 w-[460px] h-[460px] max-w-full max-h-full overflow-hidden select-none"
      >
        {/* Layer 1: Authentic printed MERITWISE certificate clipped strictly inside the curved spine */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
          }}
        >
          <MeritwiseCertificateSheet mode="corner" lightShift={lightShift} uid={uid} />
        </div>

        {/* Layer 2–4: Continuous hero cover curvature, paper thickness & contact shadow */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
              <path d={cutoutPath} />
            </clipPath>

            <filter id={shadowSoftId} x="-35%" y="-35%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={clamp(d * 0.08, 5.5, 16).toFixed(1)} />
            </filter>

            <filter id={shadowContactId} x="-25%" y="-25%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={clamp(d * 0.028, 2, 5.5).toFixed(1)} />
            </filter>

            <filter id={innerAoId} x="-30%" y="-30%" width="170%" height="170%">
              <feGaussianBlur stdDeviation={clamp(d * 0.05, 3.5, 9).toFixed(1)} />
            </filter>

            {/* Exact hero ivory match (#F8F6F0) with restrained neutral paper shading */}
            <linearGradient
              id={paperLightGradId}
              x1={midX}
              y1={midY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E2DFD9" />
              <stop offset="18%" stopColor="#EFECE6" />
              <stop offset="48%" stopColor="#F8F6F0" />
              <stop offset="72%" stopColor="#FCFBFA" />
              <stop offset="92%" stopColor="#F8F6F0" />
              <stop offset="100%" stopColor="#ECE9E2" />
            </linearGradient>

            {/* Dark theme exact cover match (#0A0A09) */}
            <linearGradient
              id={paperDarkGradId}
              x1={midX}
              y1={midY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#050504" />
              <stop offset="22%" stopColor="#121110" />
              <stop offset="56%" stopColor="#1E1D1B" />
              <stop offset="76%" stopColor="#272522" />
              <stop offset="100%" stopColor="#161514" />
            </linearGradient>
          </defs>

          {/* Soft ambient occlusion cast onto the exposed certificate beneath the spine */}
          <path
            d={cutoutPath}
            fill="none"
            stroke="rgba(18, 16, 13, 0.18)"
            strokeWidth={clamp(d * 0.08, 5.5, 15)}
            filter={`url(#${innerAoId})`}
            clipPath={`url(#${clipId})`}
          />

          {/* Soft ambient lift shadow on hero cover */}
          <path
            d={flapShadowPath}
            fill="rgba(17, 17, 16, 0.05)"
            filter={`url(#${shadowSoftId})`}
          />

          {/* Tight directional contact shadow anchoring the curl */}
          <path
            d={flapShadowPath}
            fill="rgba(17, 17, 16, 0.075)"
            filter={`url(#${shadowContactId})`}
          />

          {/* Continuous curled hero cover surface — Light Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperLightGradId})`}
            className="dark-hidden"
          />

          {/* Continuous curled hero cover surface — Dark Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperDarkGradId})`}
            className="hidden dark-shown"
          />

          {/* Subtle spine crease line seamlessly joining flat cover & curled sheet */}
          <path
            d={`M ${Rx.toFixed(1)} ${Ry.toFixed(1)} C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`}
            fill="none"
            stroke="rgba(17, 17, 16, 0.085)"
            strokeWidth="0.65"
          />

          {/* Crisp 300gsm paper-thickness bevel highlight along outer rolled lip */}
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.92)"
            strokeWidth="0.95"
            className="dark-hidden"
          />
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(229, 200, 134, 0.25)"
            strokeWidth="0.9"
            className="hidden dark-shown"
          />

          {/* Fine underside lip defining edge thickness against the shadow */}
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(17, 17, 16, 0.065)"
            strokeWidth="0.5"
            className="dark-hidden"
          />
        </svg>

        {/* Minimal invisible interactive trigger — zero text, arrows, tooltips or badges */}
        <button
          type="button"
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onFocus={() => {
            hoveredRef.current = true;
            targetRef.current = {
              d: restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.52,
              tilt: 0.055,
            };
            startSpring();
          }}
          onBlur={() => {
            hoveredRef.current = false;
            targetRef.current = { d: restSize, tilt: 0.03 };
            startSpring();
          }}
          aria-label="Reveal sample MERITWISE certificate"
          style={{ width: hitSize, height: hitSize }}
          className={`pointer-events-auto absolute bottom-0 right-0 bg-transparent border-0 p-0 m-0 outline-none focus-visible:ring-1 focus-visible:ring-[#BD9953]/70 focus-visible:ring-offset-0 touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        />
      </div>

      {/* Magazine-leaf page-turn reveal of the complete archival sample certificate */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            key="mw-cert-reveal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Sample MERITWISE Certificate Preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.36, ease: EASE_OUT }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-[#0C0B0A]/78 backdrop-blur-md"
            style={{ perspective: "1800px" }}
          >
            <motion.div
              key="mw-cert-reveal-leaf"
              style={{ transformOrigin: "left center" }}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -22, scale: 0.92, x: -18 }
              }
              animate={{ opacity: 1, rotateY: 0, scale: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, rotateY: -12, scale: 0.95, x: -12 }
              }
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.62, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[820px] will-change-transform"
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close certificate preview"
                className="absolute -top-12 right-0 inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C886]"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>

              <MeritwiseCertificateSheet mode="modal" uid={`${uid}-modal`} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
