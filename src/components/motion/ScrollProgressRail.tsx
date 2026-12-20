"use client";

import React from "react";
import { motion, useScroll, useSpring } from "motion/react";

/**
 * Ultra-thin flowing antique-gold liquid scroll progress rail pinned to the viewport top.
 */
export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-[60] pointer-events-none no-print mw-gold-fill"
      style={{ scaleX: smoothScale }}
    />
  );
}
