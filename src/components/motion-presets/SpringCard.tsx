"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export interface SpringCardProps {
  children: ReactNode;
  className?: string;
}

const scaleHover = 1.04;
const yHover = -4;

export const SpringCard = ({ children, className, ...props }: SpringCardProps & React.ComponentProps<typeof motion.div>) => {
  return (
    <motion.div
      className={className}
      initial={false}
      whileHover={{ scale: scaleHover, y: yHover }}
      whileTap={{ scale: 0.96, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 17,
        // GPU-only properties: scale and y (transforms) avoid layout thrashing.
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

SpringCard.displayName = "SpringCard";
