import React from "react";

/**
 * Shared SVG optical displacement filter definitions for WWDC25 Liquid Glass.
 * Rendered once in RootLayout with zero visual footprint.
 * Applied selectively to glass refraction layers on capable hardware;
 * text layers stay completely sharp and undistorted.
 */
export function LiquidGlassFilters() {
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
      </defs>
    </svg>
  );
}
