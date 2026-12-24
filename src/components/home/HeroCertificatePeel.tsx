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

const REST_DESKTOP = 126;
const REST_TABLET = 100;
const REST_MOBILE = 74;
const HOVER_LIFT_DESKTOP = 204;
const OPEN_DRAG_THRESHOLD = 268;
const MAX_DRAG_D = 384;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function getRestingSize(width: number) {
  if (width < 640) return REST_MOBILE;
  if (width < 1024) return REST_TABLET;
  return REST_DESKTOP;
}

/**
 * Authentic MERITWISE printed archival certificate surface modeled directly on
 * `src/lib/domain/credentials.ts` (warm archival ivory stock, hairline Swiss grid,
 * antique champagne-gold accent rule, all-gold monogram, serif recipient typography).
 */
function MeritwiseCertificateSheet({ mode }: { mode: "corner" | "modal" }) {
  if (mode === "corner") {
    // Full-scale printed corner portion anchored flush at bottom-right so the resting
    // peel reveals pure champagne-gold drafting rules and embossed brand craftsmanship —
    // never cramped miniature text or awkward mid-word clipping.
    return (
      <div
        className="w-full h-full relative overflow-hidden"
        style={{
          background:
            "linear-gradient(225deg, #FBF9F4 0%, #F7F4EC 58%, #F0ECE1 100%)",
        }}
      >
        {/* Ultra-fine uncoated archival cotton paper grain */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.28] mix-blend-multiply pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(30,26,20,0.065) 0.55px, transparent 0.55px), radial-gradient(rgba(138,105,47,0.045) 0.5px, transparent 0.5px)",
            backgroundSize: "11px 11px, 7px 7px",
            backgroundPosition: "0 0, 3px 4px",
          }}
        />

        {/* Printed outer hairline rule echoing the A4 certificate frame */}
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "1px solid rgba(189, 153, 83, 0.72)",
            borderBottom: "1px solid rgba(189, 153, 83, 0.72)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[24px] bottom-[24px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "0.6px solid rgba(17, 17, 16, 0.12)",
            borderBottom: "0.6px solid rgba(17, 17, 16, 0.12)",
          }}
        />

        {/* Crisp foil-stamped champagne-gold corner L-rule (first visible discovery) */}
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] w-[96px] h-[2px]"
          style={{
            background:
              "linear-gradient(270deg, #B99349 0%, #DFC589 52%, rgba(189,153,83,0.18) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[18px] bottom-[18px] w-[2px] h-[84px]"
          style={{
            background:
              "linear-gradient(0deg, #B99349 0%, #DFC589 52%, rgba(189,153,83,0.18) 100%)",
          }}
        />

        {/* Subtle circular blind-debossed seal arc revealed cleanly on hover / drag */}
        <div
          aria-hidden="true"
          className="absolute right-[42px] bottom-[44px] w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-full pointer-events-none flex items-center justify-center"
          style={{
            border: "0.9px solid rgba(189, 153, 83, 0.42)",
            boxShadow:
              "inset 0 0 0 4px rgba(250, 248, 243, 0.65), inset 0 0 0 4.7px rgba(189, 153, 83, 0.24)",
            background:
              "radial-gradient(circle at 38% 36%, rgba(255,255,255,0.65), rgba(235,228,210,0.22) 72%)",
          }}
        >
          <img
            src="/brand/logo-gold.webp"
            alt=""
            aria-hidden="true"
            className="w-[34px] sm:w-[38px] h-auto object-contain opacity-[0.9]"
          />
        </div>

        {/* Printed verification line revealed progressively as the corner lifts further */}
        <div className="absolute right-[138px] bottom-[54px] text-right select-none whitespace-nowrap">
          <p className="text-[7px] font-semibold uppercase tracking-[0.24em] text-[#8A692F]/85 leading-none">
            Certificate of Completion
          </p>
          <p className="mt-1.5 font-mono text-[8px] tracking-[0.12em] text-[#2A2620]/70 leading-none">
            {SAMPLE_CERT.credentialCode}
          </p>
        </div>

        {/* Subtle right-edge gold monogram watermark matching the A4 PDF */}
        <img
          src="/brand/logo-gold.webp"
          alt=""
          aria-hidden="true"
          className="absolute right-[118px] bottom-[118px] w-[190px] h-auto object-contain opacity-[0.055] pointer-events-none select-none"
        />

        {/* Whisper-soft diagonal satin paper sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(225deg, rgba(255,253,248,0.45) 0%, rgba(255,253,248,0) 48%, rgba(189,153,83,0.06) 100%)",
          }}
        />
      </div>
    );
  }

  // Full A4-landscape archival demonstration certificate for the focused reveal
  return (
    <div
      className="relative w-full aspect-[1.414/1] overflow-hidden rounded-[4px] sm:rounded-[6px] text-[#111111] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.48)]"
      style={{
        background:
          "linear-gradient(155deg, #FCFBF7 0%, #F7F4EC 58%, #F0ECE2 100%)",
      }}
    >
      {/* Heavyweight archival cotton paper grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.28] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(rgba(90,78,56,0.075) 0.6px, transparent 0.6px)",
          backgroundSize: "12px 12px",
        }}
      />

      {/* Oversized subtle gold watermark matching `credentials.ts` */}
      <img
        src="/brand/logo-gold.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-10 bottom-12 w-[48%] max-w-[380px] opacity-[0.05]"
      />

      {/* Double archival hairline framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[12px] sm:inset-[18px] border border-[#BD9953]/38"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[16px] sm:inset-[23px] border border-[#111111]/[0.075]"
      />

      <div className="relative z-10 h-full flex flex-col justify-between p-7 sm:p-11 md:p-14">
        {/* Top rule + gold accent */}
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

        {/* Center focal typography */}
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

        {/* Footer metadata & official seal */}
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
 * Refined, physically continuous bottom-right magazine-cover page curl.
 *
 * - Matched precisely to the hero ivory background (#F8F6F0 / #0A0A09 dark)
 * - Soft cylindrical curvature (never a rigid triangular fold)
 * - Restrained natural contact shadows & crisp paper-thickness rim highlight
 * - Zero idle CPU loops; responds smoothly to hover, diagonal drag, touch & keyboard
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
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({
    x: 0,
    y: 0,
    moved: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateSize = () => {
      const next = getRestingSize(window.innerWidth);
      setRestSize(next);
      if (!draggingRef.current) {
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

  // Overdamped spring settling — runs ONLY during interaction/restoration
  const startSpring = useCallback(() => {
    if (prefersReducedMotion) {
      currentRef.current = { ...targetRef.current };
      velRef.current = { d: 0, tilt: 0 };
      setGeom({ ...targetRef.current });
      return;
    }
    if (rafRef.current !== null) return;

    let lastTime = performance.now();
    const stiffness = 158;
    const damping = 23.5;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const cur = currentRef.current;
      const tgt = targetRef.current;
      const vel = velRef.current;

      const forceD = (tgt.d - cur.d) * stiffness;
      const forceT = (tgt.tilt - cur.tilt) * (stiffness * 0.88);

      vel.d = (vel.d + forceD * dt) * Math.exp(-damping * dt);
      vel.tilt = (vel.tilt + forceT * dt) * Math.exp(-damping * dt);

      cur.d += vel.d * dt;
      cur.tilt += vel.tilt * dt;

      setGeom({ d: cur.d, tilt: cur.tilt });

      const settled =
        Math.abs(tgt.d - cur.d) < 0.2 &&
        Math.abs(vel.d) < 0.35 &&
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
    const lift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.5;
    targetRef.current = { d: lift, tilt: 0.055 };
    startSpring();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Distance inward diagonally from the extreme bottom-right corner
    const lx = Math.max(0, rect.right - e.clientX);
    const ly = Math.max(0, rect.bottom - e.clientY);

    if (draggingRef.current) {
      const movedDist = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      );
      if (movedDist > 6) dragStartRef.current.moved = true;

      const rawDist = (lx + ly) * 0.72;
      const resisted =
        rawDist <= OPEN_DRAG_THRESHOLD
          ? rawDist
          : OPEN_DRAG_THRESHOLD + (rawDist - OPEN_DRAG_THRESHOLD) * 0.4;
      const d = clamp(resisted, restSize * 0.78, MAX_DRAG_D);
      const tilt = clamp(((ly - lx) / Math.max(120, lx + ly)) * 0.3, -0.18, 0.2);

      targetRef.current = { d, tilt };
      startSpring();
      return;
    }

    if (e.pointerType === "mouse") {
      const baseLift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.5;
      const distBoost = clamp((lx + ly) * 0.13, 0, 34);
      const tilt = clamp(((ly - lx) / Math.max(140, lx + ly)) * 0.2, -0.12, 0.16);
      targetRef.current = { d: baseLift + distBoost, tilt };
      startSpring();
    }
  };

  const handlePointerLeave = () => {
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

  // --- Photorealistic cylindrical Bezier curl geometry (bottom-right anchor) ---
  const W = 450;
  const H = 450;
  const { d, tilt } = geom;

  // Spine entry points on extreme right edge & bottom edge
  const rightAnchorY = clamp(d * (1 + tilt * 0.8), 52, H - 38);
  const bottomAnchorX = clamp(d * (1 - tilt * 0.8), 52, W - 38);

  const Rx = W;
  const Ry = H - rightAnchorY;
  const Bx = W - bottomAnchorX;
  const By = H;

  // True curved rolling spine (stronger natural belly, zero rigid straight fold)
  const midX = (Rx + Bx) * 0.5;
  const midY = (Ry + By) * 0.5;
  const spineBow = clamp(d * 0.135, 7, 36);
  const spineC1X = Rx - bottomAnchorX * 0.18 - spineBow * 0.42;
  const spineC1Y = Ry + rightAnchorY * 0.24 - spineBow * 0.22;
  const spineC2X = Bx + bottomAnchorX * 0.24 - spineBow * 0.22;
  const spineC2Y = By - rightAnchorY * 0.18 - spineBow * 0.42;

  // Gently rolled outer tip (pulled slightly inward by real paper bending stiffness)
  const tipTension = 0.84;
  const tipX = clamp(W - bottomAnchorX * tipTension - spineBow * 0.3, 22, W - 36);
  const tipY = clamp(H - rightAnchorY * tipTension - spineBow * 0.3, 22, H - 36);

  // Smooth rounded cylindrical outer edges curving organically into the lifted tip
  const rightEdgeC1X = Rx - bottomAnchorX * 0.3;
  const rightEdgeC1Y = Ry + rightAnchorY * 0.04 - spineBow * 0.18;
  const rightEdgeC2X = tipX + bottomAnchorX * 0.36;
  const rightEdgeC2Y = tipY - rightAnchorY * 0.08;

  const bottomEdgeC1X = Bx - bottomAnchorX * 0.04 - spineBow * 0.18;
  const bottomEdgeC1Y = By - rightAnchorY * 0.3;
  const bottomEdgeC2X = tipX - bottomAnchorX * 0.08;
  const bottomEdgeC2Y = tipY + rightAnchorY * 0.36;

  // Path 1: Revealed certificate cutout cleanly following the rolled spine curve
  const cutoutPath = [
    `M ${W} ${H}`,
    `L ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    "Z",
  ].join(" ");

  // Path 2: Continuous 3D curled flap reverse surface
  const flapPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    `C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  // Soft restrained outer shadow (tighter contact + subtle ambient lift)
  const s = clamp(d * 0.075, 5, 22);
  const flapShadowPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `C ${(spineC1X - s * 0.25).toFixed(1)} ${(spineC1Y - s * 0.25).toFixed(1)} ${(spineC2X - s * 0.25).toFixed(1)} ${(spineC2Y - s * 0.25).toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${(bottomEdgeC1X - s * 0.9).toFixed(1)} ${(bottomEdgeC1Y - s * 0.35).toFixed(1)} ${(bottomEdgeC2X - s * 1.1).toFixed(1)} ${(bottomEdgeC2Y - s * 0.55).toFixed(1)} ${(tipX - s * 0.95).toFixed(1)} ${(tipY - s * 0.72).toFixed(1)}`,
    `C ${(rightEdgeC2X - s * 0.55).toFixed(1)} ${(rightEdgeC2Y - s * 1.1).toFixed(1)} ${(rightEdgeC1X - s * 0.35).toFixed(1)} ${(rightEdgeC1Y - s * 0.9).toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  const clipId = `mw-peel-cutout-${uid}`;
  const shadowSoftId = `mw-peel-shadow-soft-${uid}`;
  const shadowContactId = `mw-peel-shadow-contact-${uid}`;
  const innerAoId = `mw-peel-inner-ao-${uid}`;
  const paperLightGradId = `mw-peel-paper-light-${uid}`;
  const paperDarkGradId = `mw-peel-paper-dark-${uid}`;
  const goldBounceId = `mw-peel-gold-bounce-${uid}`;

  const hitSize = Math.max(restSize + 34, geom.d + 26);

  return (
    <>
      <div
        ref={containerRef}
        className="pointer-events-none absolute bottom-0 right-0 z-20 w-[450px] h-[450px] max-w-full max-h-full overflow-hidden select-none"
      >
        {/* Layer 1: Authentic printed MERITWISE certificate revealed through the curved cutout */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
          }}
        >
          <MeritwiseCertificateSheet mode="corner" />
        </div>

        {/* Layer 2–4: Physically matched reverse-paper curl, thickness edge & restrained shadows */}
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
              <feGaussianBlur stdDeviation={clamp(d * 0.085, 6, 17).toFixed(1)} />
            </filter>

            <filter id={shadowContactId} x="-25%" y="-25%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={clamp(d * 0.032, 2.5, 6.5).toFixed(1)} />
            </filter>

            <filter id={innerAoId} x="-30%" y="-30%" width="170%" height="170%">
              <feGaussianBlur stdDeviation={clamp(d * 0.055, 4, 10).toFixed(1)} />
            </filter>

            {/* Precisely matched neutral-ivory uncoated cover stock (#F8F6F0 hero match, zero yellow cast) */}
            <linearGradient
              id={paperLightGradId}
              x1={midX}
              y1={midY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#DDDAD3" />
              <stop offset="16%" stopColor="#EAE7E0" />
              <stop offset="44%" stopColor="#F5F3ED" />
              <stop offset="68%" stopColor="#FCFBF7" />
              <stop offset="88%" stopColor="#F5F3ED" />
              <stop offset="100%" stopColor="#EAE7E0" />
            </linearGradient>

            {/* Dark theme matte obsidian cover reverse */}
            <linearGradient
              id={paperDarkGradId}
              x1={midX}
              y1={midY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#040404" />
              <stop offset="22%" stopColor="#141312" />
              <stop offset="56%" stopColor="#232220" />
              <stop offset="76%" stopColor="#2D2B28" />
              <stop offset="100%" stopColor="#1A1918" />
            </linearGradient>

            {/* Whisper-subtle reflected champagne-gold bounce solely at the crease mouth */}
            <radialGradient
              id={goldBounceId}
              cx={midX}
              cy={midY}
              r={Math.max(42, d * 0.58)}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#DFC68A" stopOpacity="0.11" />
              <stop offset="60%" stopColor="#DFC68A" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#DFC68A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft ambient occlusion cast onto the exposed certificate beneath the spine */}
          <path
            d={cutoutPath}
            fill="none"
            stroke="rgba(18, 16, 13, 0.22)"
            strokeWidth={clamp(d * 0.085, 6, 16)}
            filter={`url(#${innerAoId})`}
            clipPath={`url(#${clipId})`}
          />

          {/* Wide soft ambient lift shadow on hero cover */}
          <path
            d={flapShadowPath}
            fill="rgba(17, 17, 16, 0.065)"
            filter={`url(#${shadowSoftId})`}
          />

          {/* Tight directional contact shadow anchoring the lifted curl */}
          <path
            d={flapShadowPath}
            fill="rgba(17, 17, 16, 0.085)"
            filter={`url(#${shadowContactId})`}
          />

          {/* Curled paper reverse surface — Light Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperLightGradId})`}
            className="dark-hidden"
          />

          {/* Curled paper reverse surface — Dark Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperDarkGradId})`}
            className="hidden dark-shown"
          />

          {/* Delicate warm reflection solely near the crease */}
          <path d={flapPath} fill={`url(#${goldBounceId})`} />

          {/* Ultra-subtle spine crease hairline for continuous cover-to-curl transition */}
          <path
            d={`M ${Rx.toFixed(1)} ${Ry.toFixed(1)} C ${spineC1X.toFixed(1)} ${spineC1Y.toFixed(1)} ${spineC2X.toFixed(1)} ${spineC2Y.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`}
            fill="none"
            stroke="rgba(17, 17, 16, 0.1)"
            strokeWidth="0.75"
          />

          {/* Realistic 300gsm paper-thickness bevel edge along outer rolled lip */}
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="0.95"
            className="dark-hidden"
          />
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(229, 200, 134, 0.28)"
            strokeWidth="0.9"
            className="hidden dark-shown"
          />

          {/* Tiny hairline underside thickness lip separating edge from shadow */}
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(17, 17, 16, 0.08)"
            strokeWidth="0.55"
            className="dark-hidden"
          />
        </svg>

        {/* Minimal invisible interactive hit area — zero labels, arrows, or badges */}
        <button
          type="button"
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onFocus={() => {
            targetRef.current = {
              d: restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.5,
              tilt: 0.055,
            };
            startSpring();
          }}
          onBlur={() => {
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

      {/* Focused full A4-landscape certificate presentation with page-turn lift */}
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
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.34, ease: EASE_OUT }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-[#0D0C0A]/76 backdrop-blur-md"
            style={{ perspective: "1400px" }}
          >
            <motion.div
              key="mw-cert-reveal-sheet"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.91, y: 24, rotateY: -6, rotateX: 3 }
              }
              animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0, rotateX: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 14, rotateY: -2 }
              }
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.52, ease: EASE_OUT }}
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

              <MeritwiseCertificateSheet mode="modal" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
