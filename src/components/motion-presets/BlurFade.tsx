"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export interface BlurFadeProps {
  children: ReactNode;
  className?: string;
}

export const BlurFade = ({ children, className }: BlurFadeProps) => {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

BlurFade.displayName = "BlurFade";
