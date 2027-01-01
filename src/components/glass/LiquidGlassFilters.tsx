"use client";

import React, { useEffect, useRef } from "react";

/**
 * Generates a mathematically smooth radial meniscus normal map (128x128 PNG data URL)
 * for true convex Apple-inspired Liquid Glass edge refraction via SVG feDisplacementMap.
 *
 * Center stays optically clear with gentle magnification; outer rim bends light inward
 * steeply like a curved water droplet / spherical glass bevel.
 */
function generateMeniscusLensMap(size = 128): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;

      if (r === 0 || r >= 1) {
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      const nx = dx / r;
      const ny = dy / r;

      // Convex meniscus profile: gentle lens dome + steep bevel refraction near the rim
      const bevelStart = 0.42;
      let slope = 0;
      if (r <= bevelStart) {
        // Subtle center dome convexity
        slope = -0.14 * (r / bevelStart);
      } else {
        const t = Math.min(1, (r - bevelStart) / (1 - bevelStart));
        // Smooth Snell-like curve rising sharply toward the perimeter edge, tapering gently at 1.0
        const edgeCurve = Math.pow(t, 2.2) * Math.sin(Math.min(1, (1 - t) * 5.2) * (Math.PI / 2));
        slope = -(0.14 + 0.86 * edgeCurve);
      }

      data[idx] = Math.round(128 + nx * slope * 127);
      data[idx + 1] = Math.round(128 + ny * slope * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Shared SVG optical displacement filter definitions for WWDC25 Liquid Glass.
 * Rendered once in RootLayout with zero visual footprint.
 * Applied selectively to glass refraction layers on capable hardware;
 * text and icon layers stay completely sharp and undistorted.
 */
export function LiquidGlassFilters() {
  const feImageRef = useRef<SVGFEImageElement>(null);

  useEffect(() => {
    const el = feImageRef.current;
    if (!el) return;
    const url = generateMeniscusLensMap(128);
    if (url) {
      el.setAttribute("href", url);
      el.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
    }
  }, []);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="fixed w-0 h-0 overflow-hidden pointer-events-none"
    >
      <defs>
        <filter
          id="mw-liquid-refract"
          x="-8%"
          y="-8%"
          width="116%"
          height="116%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2.5" result="smoothNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothNoise"
            scale="6"
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
        </filter>

        {/* High-precision radial meniscus lens with subtle RGB chromatic dispersion */}
        <filter
          id="mw-liquid-lens-orb"
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
          colorInterpolationFilters="sRGB"
          primitiveUnits="objectBoundingBox"
        >
          <feImage
            ref={feImageRef}
            result="lensMap"
            x="0"
            y="0"
            width="1"
            height="1"
            preserveAspectRatio="none"
          />

          {/* Separate R / G / B channels for subtle prismatic edge dispersion */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="0.18"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispR"
          />
          <feColorMatrix
            in="dispR"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="rOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="0.14"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispG"
          />
          <feColorMatrix
            in="dispG"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="gOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="0.10"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispB"
          />
          <feColorMatrix
            in="dispB"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="bOnly"
          />

          <feBlend in="rOnly" in2="gOnly" mode="screen" result="rg" />
          <feBlend in="rg" in2="bOnly" mode="screen" result="dispersed" />
          <feGaussianBlur in="dispersed" stdDeviation="0.008" result="softened" />
        </filter>
      </defs>
    </svg>
  );
}
