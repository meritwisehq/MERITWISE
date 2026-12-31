"use client";

import React from "react";
import { motion, useScroll, useSpring } from "motion/react";

/**
 * Hairline 1.5px antique-gold scroll progress indicator pinned to the top edge
 * of the viewport for long editorial, catalogue, and policy reading experiences.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50 pointer-events-none no-print"
      style={{
        scaleX,
        background:
          "linear-gradient(90deg, #9C752D 0%, #BD9953 50%, #E8D5A3 100%)",
      }}
    />
  );
}
