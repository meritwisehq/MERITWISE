"use client";

import React, { useRef, useState } from "react";

interface CredentialTiltCardProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Tactile credential card wrapper with gentle 3D perspective tilt and a
 * pointer-tracked diagonal champagne foil reflection on desktop hover.
 */
export function CredentialTiltCard({ children, className }: CredentialTiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({
    transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)",
  });
  const [foil, setFoil] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotY = (px - 0.5) * 4.5;
    const rotX = (0.5 - py) * 3.5;
    setStyle({
      transform: `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`,
    });
    setFoil({ x: px * 100, y: py * 100, active: true });
  };

  const handleLeave = () => {
    setStyle({ transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)" });
    setFoil((f) => ({ ...f, active: false }));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={style}
      className={`relative overflow-hidden transition-transform duration-200 ease-out will-change-transform ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: foil.active ? 1 : 0,
          background: `radial-gradient(460px circle at ${foil.x}% ${foil.y}%, rgba(232, 213, 163, 0.14), transparent 62%)`,
        }}
      />
      <div className="relative z-20">{children}</div>
    </div>
  );
}
