"use client";

import { motion } from "motion/react";

export function HeroEmoji() {
  return (
    <motion.span
      className="text-6xl md:text-8xl"
      animate={{ y: [0, -20, 0] }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 15,
        mass: 0.8,
        repeat: Infinity,
        repeatType: "reverse",
      }}
    >
      🧸
    </motion.span>
  );
}
