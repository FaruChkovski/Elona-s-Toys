"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
}

export const StaggerContainer = ({ children, className }: StaggerContainerProps) => {
  return (
    <motion.div
      className={className}
      initial={false}
      animate={{ opacity: 1 }}
      variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: { staggerChildren: 0.08 },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

StaggerContainer.displayName = "StaggerContainer";
