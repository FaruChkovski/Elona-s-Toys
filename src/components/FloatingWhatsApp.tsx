"use client";

import { motion } from "motion/react";

export function FloatingWhatsApp() {
  const number = "96178702712";

  return (
    <motion.a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 25,
      }}
      className="fixed bottom-[30px] right-[24px] z-[70] flex items-center justify-center w-14 h-14 bg-[var(--purple-soft)] rounded-full shadow-lg shadow-black/20 focus:outline-none focus:ring-4 focus:ring-[var(--purple-soft)]/40"
      aria-label="Chat on WhatsApp"
    >
      <span className="text-2xl">💬</span>
    </motion.a>
  );
}
