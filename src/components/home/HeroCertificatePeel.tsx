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
  /** Fold distance along bottom-left corner edges (px) */
  d: number;
  /** Subtle directional tilt bias (-0.24 .. +0.24) driven by pointer */
  tilt: number;
}

const REST_DESKTOP = 128; // Within preferred 100–140px window
const REST_TABLET = 102;
const REST_MOBILE = 76;
const HOVER_LIFT_DESKTOP = 198;
const OPEN_DRAG_THRESHOLD = 265;
const MAX_DRAG_D = 380;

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
 * Authentic MERITWISE archival certificate surface modeled on
 * `src/lib/domain/credentials.ts` (warm ivory paper, antique gold rule,
 * official gold monogram, serif recipient typography, verification block).
 */
function MeritwiseCertificateSheet({ mode }: { mode: "corner" | "modal" }) {
  if (mode === "corner") {
    // Cropped strictly to the bottom-right gold corner detailing so the first
    // glimpse underneath is refined antique-gold craftsmanship & brand authenticity.
    return (
      <div
        className="w-full h-full relative overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 88% 88%, #FDFBF5 0%, #F4EFE4 56%, #E8DFCE 100%)",
        }}
      >
        {/* Subtle heavyweight archival paper fiber grain */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.38] mix-blend-multiply pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(110,92,58,0.09) 0.65px, transparent 0.65px), radial-gradient(rgba(20,18,14,0.05) 0.55px, transparent 0.55px)",
            backgroundSize: "14px 14px, 9px 9px",
            backgroundPosition: "0 0, 4px 5px",
          }}
        />

        {/* Delicate double champagne-gold archival border anchored at bottom-right */}
        <div
          aria-hidden="true"
          className="absolute right-[14px] bottom-[14px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "1.4px solid rgba(189, 153, 83, 0.88)",
            borderBottom: "1.4px solid rgba(189, 153, 83, 0.88)",
            boxShadow: "inset -4px -4px 0 0 rgba(189,153,83,0.12)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[19px] bottom-[19px] left-[-100%] top-[-100%] pointer-events-none"
          style={{
            borderRight: "0.7px solid rgba(138, 105, 47, 0.55)",
            borderBottom: "0.7px solid rgba(138, 105, 47, 0.55)",
          }}
        />

        {/* Fine gold corner accent bar echoing the official A4 PDF rule */}
        <div
          aria-hidden="true"
          className="absolute right-[14px] bottom-[14px] w-[74px] h-[2.5px]"
          style={{
            background:
              "linear-gradient(270deg, #C7A35B 0%, #E7CE92 58%, rgba(189,153,83,0.2) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute right-[14px] bottom-[14px] w-[2.5px] h-[64px]"
          style={{
            background:
              "linear-gradient(0deg, #C7A35B 0%, #E7CE92 58%, rgba(189,153,83,0.2) 100%)",
          }}
        />

        {/* Authentic MERITWISE all-gold monogram nestled into the revealed corner */}
        <div className="absolute right-[28px] bottom-[44px] flex flex-col items-end text-right gap-1.5 select-none">
          <img
            src="/brand/logo-gold.webp"
            alt=""
            aria-hidden="true"
            className="h-[22px] sm:h-[26px] w-auto object-contain opacity-[0.94] drop-shadow-[0_1px_1px_rgba(138,105,47,0.2)]"
          />
          <span className="text-[7px] sm:text-[7.5px] font-semibold uppercase tracking-[0.26em] text-[#8A692F]/90 leading-none">
            Certificate of Completion
          </span>
          <span className="font-mono text-[6.5px] sm:text-[7px] tracking-[0.14em] text-[#4E4639]/75 leading-none">
            {SAMPLE_CERT.credentialCode}
          </span>
        </div>

        {/* Soft embossed watermark hint higher up inside the peel */}
        <img
          src="/brand/logo-gold.webp"
          alt=""
          aria-hidden="true"
          className="absolute right-[128px] bottom-[112px] w-[150px] h-auto object-contain opacity-[0.08] pointer-events-none select-none"
        />

        {/* Subtle golden foil shimmer near the corner */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(225deg, rgba(232,208,148,0.18) 0%, rgba(232,208,148,0) 42%, rgba(189,153,83,0.11) 100%)",
          }}
        />
      </div>
    );
  }

  // Full A4-landscape inspired demonstration certificate for the focused reveal
  return (
    <div
      className="relative w-full aspect-[1.414/1] overflow-hidden rounded-[6px] sm:rounded-[8px] text-[#111111] shadow-[0_38px_90px_-28px_rgba(0,0,0,0.45)]"
      style={{
        background:
          "linear-gradient(155deg, #FCFBF7 0%, #F7F3EA 54%, #EFE9DC 100%)",
      }}
    >
      {/* Heavyweight archival paper grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.3] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(rgba(110,92,58,0.08) 0.65px, transparent 0.65px)",
          backgroundSize: "12px 12px",
        }}
      />

      {/* Oversized subtle gold watermark matching `credentials.ts` */}
      <img
        src="/brand/logo-gold.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-10 bottom-12 w-[48%] max-w-[380px] opacity-[0.055]"
      />

      {/* Double archival hairline framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[12px] sm:inset-[18px] border border-[#BD9953]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[16px] sm:inset-[23px] border border-[#111111]/[0.07]"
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
              <div className="inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full border border-[#BD9953]/70 bg-[#F9F5EB]">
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
 * Physically realistic bottom-left magazine-cover page curl integrated into
 * the hero section's extreme bottom-left edge.
 *
 * - Default: ~128px peeled on desktop (proportionally scaled on tablet/mobile)
 * - Hover: smooth organic lift & pointer-responsive curvature tilt
 * - Drag / touch-drag: direct elastic following; releases back via damped spring
 * - Click / tap / Enter: opens full archival sample certificate reveal
 * - Zero idle animation loops; 100% vector + GPU compositing
 */
export function HeroCertificatePeel() {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();

  const [restSize, setRestSize] = useState(REST_DESKTOP);
  const [geom, setGeom] = useState<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.04 });
  const [isDragging, setIsDragging] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const targetRef = useRef<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.04 });
  const currentRef = useRef<PeelGeometry>({ d: REST_DESKTOP, tilt: 0.04 });
  const velRef = useRef<PeelGeometry>({ d: 0, tilt: 0 });
  const rafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean }>({
    x: 0,
    y: 0,
    moved: false,
  });
  const containerRef = useRef<HTMLDivElement>(null);

  // Responsive resting fold size (zero CLS — initialized safely on desktop width)
  useEffect(() => {
    const updateSize = () => {
      const next = getRestingSize(window.innerWidth);
      setRestSize(next);
      if (!draggingRef.current) {
        targetRef.current = { d: next, tilt: 0.04 };
        currentRef.current = { d: next, tilt: 0.04 };
        velRef.current = { d: 0, tilt: 0 };
        setGeom({ d: next, tilt: 0.04 });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Damped spring integrator — runs ONLY while settling, sleeps completely when idle
  const startSpring = useCallback(() => {
    if (prefersReducedMotion) {
      currentRef.current = { ...targetRef.current };
      velRef.current = { d: 0, tilt: 0 };
      setGeom({ ...targetRef.current });
      return;
    }
    if (rafRef.current !== null) return;

    let lastTime = performance.now();
    const stiffness = 175;
    const damping = 24; // Slightly overdamped-crisp: zero cartoon bounce

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const cur = currentRef.current;
      const tgt = targetRef.current;
      const vel = velRef.current;

      const forceD = (tgt.d - cur.d) * stiffness;
      const forceT = (tgt.tilt - cur.tilt) * (stiffness * 0.9);

      vel.d = (vel.d + forceD * dt) * Math.exp(-damping * dt);
      vel.tilt = (vel.tilt + forceT * dt) * Math.exp(-damping * dt);

      cur.d += vel.d * dt;
      cur.tilt += vel.tilt * dt;

      setGeom({ d: cur.d, tilt: cur.tilt });

      const settled =
        Math.abs(tgt.d - cur.d) < 0.25 &&
        Math.abs(vel.d) < 0.4 &&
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

  // Close modal on Escape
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
    const lift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.48;
    targetRef.current = { d: lift, tilt: 0.06 };
    startSpring();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Local coords from extreme bottom-right corner (0, 0)
    const lx = Math.max(0, rect.right - e.clientX);
    const ly = Math.max(0, rect.bottom - e.clientY);

    if (draggingRef.current) {
      const movedDist = Math.hypot(
        e.clientX - dragStartRef.current.x,
        e.clientY - dragStartRef.current.y
      );
      if (movedDist > 6) dragStartRef.current.moved = true;

      // Natural elastic resistance as corner is pulled further from origin
      const rawDist = (lx + ly) * 0.72;
      const resisted =
        rawDist <= OPEN_DRAG_THRESHOLD
          ? rawDist
          : OPEN_DRAG_THRESHOLD +
            (rawDist - OPEN_DRAG_THRESHOLD) * 0.42;
      const d = clamp(resisted, restSize * 0.75, MAX_DRAG_D);
      const tilt = clamp((ly - lx) / Math.max(120, lx + ly) * 0.34, -0.2, 0.22);

      targetRef.current = { d, tilt };
      startSpring();
      return;
    }

    if (e.pointerType === "mouse") {
      const baseLift = restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.48;
      const distBoost = clamp((lx + ly) * 0.14, 0, 38);
      const tilt = clamp((ly - lx) / Math.max(140, lx + ly) * 0.22, -0.14, 0.18);
      targetRef.current = { d: baseLift + distBoost, tilt };
      startSpring();
    }
  };

  const handlePointerLeave = () => {
    if (draggingRef.current) return;
    targetRef.current = { d: restSize, tilt: 0.04 };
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

    targetRef.current = { d: restSize, tilt: 0.04 };
    startSpring();
  };

  // --- Exact SVG Bezier page-curl geometry in an anchored W×H box at bottom-right ---
  const W = 440;
  const H = 440;
  const { d, tilt } = geom;

  // Anchors where the curved crease meets the extreme right edge & bottom edge
  const rightAnchorY = clamp(d * (1 + tilt * 0.85), 54, H - 36);
  const bottomAnchorX = clamp(d * (1 - tilt * 0.85), 54, W - 36);

  // SVG coordinates (bottom-right corner is x = W, y = H)
  const Rx = W;
  const Ry = H - rightAnchorY;
  const Bx = W - bottomAnchorX;
  const By = H;

  // Subtle inward bow along the crease line (real rolled paper spine curvature)
  const midCreaseX = (Rx + Bx) * 0.5;
  const midCreaseY = (Ry + By) * 0.5;
  const bow = clamp(d * 0.075, 4, 22);
  const creaseCtrlX = midCreaseX - bow * 0.55;
  const creaseCtrlY = midCreaseY - bow * 0.55;

  // Reflected curled tip (softened inward & lifted by cylindrical curl tension)
  const liftScale = 0.88;
  const tipX = clamp(W - bottomAnchorX * liftScale - bow * 0.35, 18, W - 36);
  const tipY = clamp(H - rightAnchorY * liftScale - bow * 0.35, 18, H - 36);

  // Smooth cubic control points shaping the rolled outer paper edges
  const rightEdgeC1X = Rx - bottomAnchorX * 0.24;
  const rightEdgeC1Y = Ry + rightAnchorY * 0.02 - bow * 0.2;
  const rightEdgeC2X = tipX + bottomAnchorX * 0.32;
  const rightEdgeC2Y = tipY - rightAnchorY * 0.06;

  const bottomEdgeC1X = Bx - bottomAnchorX * 0.02 - bow * 0.15;
  const bottomEdgeC1Y = By - rightAnchorY * 0.24;
  const bottomEdgeC2X = tipX - bottomAnchorX * 0.06;
  const bottomEdgeC2Y = tipY + rightAnchorY * 0.32;

  // Path 1: Revealed certificate cutout behind the lifted corner
  const cutoutPath = `M ${W} ${H} L ${W} ${Ry.toFixed(1)} Q ${creaseCtrlX.toFixed(1)} ${creaseCtrlY.toFixed(1)} ${Bx.toFixed(1)} ${H} Z`;

  // Path 2: Curled reverse paper flap with smooth continuous curves
  const flapPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `Q ${creaseCtrlX.toFixed(1)} ${creaseCtrlY.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    `C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  // Subtle shadow polygon extending diagonally past the lifted flap onto the hero cover
  const shadowOffset = clamp(d * 0.12, 8, 34);
  const flapShadowPath = [
    `M ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    `Q ${(creaseCtrlX - shadowOffset * 0.35).toFixed(1)} ${(creaseCtrlY - shadowOffset * 0.35).toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`,
    `C ${(bottomEdgeC1X - shadowOffset * 0.9).toFixed(1)} ${(bottomEdgeC1Y - shadowOffset * 0.5).toFixed(1)} ${(bottomEdgeC2X - shadowOffset * 1.15).toFixed(1)} ${(bottomEdgeC2Y - shadowOffset * 0.6).toFixed(1)} ${(tipX - shadowOffset * 1.05).toFixed(1)} ${(tipY - shadowOffset * 0.72).toFixed(1)}`,
    `C ${(rightEdgeC2X - shadowOffset * 0.65).toFixed(1)} ${(rightEdgeC2Y - shadowOffset * 1.05).toFixed(1)} ${(rightEdgeC1X - shadowOffset * 0.35).toFixed(1)} ${(rightEdgeC1Y - shadowOffset * 0.85).toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`,
    "Z",
  ].join(" ");

  const clipId = `mw-peel-cutout-${uid}`;
  const shadowBlurId = `mw-peel-shadow-${uid}`;
  const innerShadowId = `mw-peel-inner-${uid}`;
  const paperLightGradId = `mw-peel-paper-light-${uid}`;
  const paperDarkGradId = `mw-peel-paper-dark-${uid}`;
  const goldBounceId = `mw-peel-gold-bounce-${uid}`;

  const hitSize = Math.max(restSize + 36, geom.d + 28);

  return (
    <>
      {/* Anchored strictly to the extreme bottom-right corner of the hero cover */}
      <div
        ref={containerRef}
        className="pointer-events-none absolute bottom-0 right-0 z-20 w-[440px] h-[440px] max-w-full max-h-full overflow-hidden select-none"
      >
        {/* Layer 1: Authentic MERITWISE archival certificate revealed strictly inside the curved cutout */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
          }}
        >
          <MeritwiseCertificateSheet mode="corner" />
        </div>

        {/* Layer 2–4: Vector shadows, curvature shading, gold bounce & paper thickness rim */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
              <path d={cutoutPath} />
            </clipPath>

            <filter id={shadowBlurId} x="-35%" y="-35%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={clamp(d * 0.085, 6, 18).toFixed(1)} />
            </filter>

            <filter id={innerShadowId} x="-35%" y="-35%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={clamp(d * 0.06, 4, 11).toFixed(1)} />
            </filter>

            {/* Light-mode matte uncoated ivory reverse-paper cylindrical roll shading */}
            <linearGradient
              id={paperLightGradId}
              x1={midCreaseX}
              y1={midCreaseY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#CFC7B9" />
              <stop offset="16%" stopColor="#E4DDD0" />
              <stop offset="46%" stopColor="#F5F1E8" />
              <stop offset="68%" stopColor="#FCFAF5" />
              <stop offset="88%" stopColor="#ECE6DA" />
              <stop offset="100%" stopColor="#DFD7C8" />
            </linearGradient>

            {/* Dark-mode matte charcoal cover reverse shading */}
            <linearGradient
              id={paperDarkGradId}
              x1={midCreaseX}
              y1={midCreaseY}
              x2={tipX}
              y2={tipY}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#050504" />
              <stop offset="22%" stopColor="#141311" />
              <stop offset="56%" stopColor="#262420" />
              <stop offset="76%" stopColor="#322F2A" />
              <stop offset="100%" stopColor="#1C1B18" />
            </linearGradient>

            {/* Subtle champagne-gold reflected light bounced from the certificate beneath */}
            <radialGradient
              id={goldBounceId}
              cx={midCreaseX}
              cy={midCreaseY}
              r={Math.max(48, d * 0.85)}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E5C886" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#DFC48A" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#DFC48A" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft ambient occlusion cast onto the exposed certificate beneath the crease */}
          <path
            d={cutoutPath}
            fill="none"
            stroke="rgba(26, 20, 12, 0.28)"
            strokeWidth={clamp(d * 0.09, 6, 18)}
            filter={`url(#${innerShadowId})`}
            clipPath={`url(#${clipId})`}
          />

          {/* Directional contact shadow cast onto the ivory hero cover behind the lifted flap */}
          <path
            d={flapShadowPath}
            fill="rgba(22, 18, 12, 0.16)"
            filter={`url(#${shadowBlurId})`}
          />

          {/* Curled reverse paper surface — Light Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperLightGradId})`}
            className="dark-hidden"
          />

          {/* Curled reverse paper surface — Dark Theme */}
          <path
            d={flapPath}
            fill={`url(#${paperDarkGradId})`}
            className="hidden dark-shown"
          />

          {/* Reflected champagne-gold light washing across the inner curved surface */}
          <path d={flapPath} fill={`url(#${goldBounceId})`} />

          {/* Crisp crease contact hairline anchoring the roll to the hero surface */}
          <path
            d={`M ${Rx.toFixed(1)} ${Ry.toFixed(1)} Q ${creaseCtrlX.toFixed(1)} ${creaseCtrlY.toFixed(1)} ${Bx.toFixed(1)} ${By.toFixed(1)}`}
            fill="none"
            stroke="rgba(24, 20, 14, 0.18)"
            strokeWidth="1"
          />

          {/* Delicate heavyweight paper-thickness rim highlight along outer curled edge */}
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(255, 253, 248, 0.85)"
            strokeWidth="1.05"
            className="dark-hidden"
          />
          <path
            d={`M ${Bx.toFixed(1)} ${By.toFixed(1)} C ${bottomEdgeC1X.toFixed(1)} ${bottomEdgeC1Y.toFixed(1)} ${bottomEdgeC2X.toFixed(1)} ${bottomEdgeC2Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} C ${rightEdgeC2X.toFixed(1)} ${rightEdgeC2Y.toFixed(1)} ${rightEdgeC1X.toFixed(1)} ${rightEdgeC1Y.toFixed(1)} ${Rx.toFixed(1)} ${Ry.toFixed(1)}`}
            fill="none"
            stroke="rgba(229, 200, 134, 0.35)"
            strokeWidth="1"
            className="hidden dark-shown"
          />
        </svg>

        {/* Layer 5: Minimal invisible interactive trigger (no text, no arrows, no labels) */}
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
              d: restSize >= REST_DESKTOP ? HOVER_LIFT_DESKTOP : restSize * 1.48,
              tilt: 0.06,
            };
            startSpring();
          }}
          onBlur={() => {
            targetRef.current = { d: restSize, tilt: 0.04 };
            startSpring();
          }}
          aria-label="Reveal sample MERITWISE certificate"
          style={{ width: hitSize, height: hitSize }}
          className={`pointer-events-auto absolute bottom-0 right-0 bg-transparent border-0 p-0 m-0 outline-none focus-visible:ring-1 focus-visible:ring-[#BD9953]/70 focus-visible:ring-offset-0 touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        />
      </div>

      {/* Focused full-certificate presentation on click, tap, or completed drag */}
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
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.32, ease: EASE_OUT }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-[#0D0C0A]/78 backdrop-blur-md"
          >
            <motion.div
              key="mw-cert-reveal-sheet"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, y: 26, rotate: 1.2 }
              }
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95, y: 16 }
              }
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.48, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[820px]"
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
