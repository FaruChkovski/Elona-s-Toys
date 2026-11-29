"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, useEffect, useRef, useCallback } from "react";
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from "@/lib/auth";
import { lockScroll, trapFocus } from "@/components/ui/overlay-utils";

export function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const restore = trapFocus(modalRef.current!, onClose);
    document.addEventListener("keydown", handleKeyDown);
    return () => { unlock(); restore(); document.removeEventListener("keydown", handleKeyDown); };
  }, [open, handleKeyDown, onClose]);

  if (!open) return null;

  const handleGoogle = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithGoogle();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleEmail = async (isSignup: boolean) => {
    setLoading(true);
    setError("");
    try {
      if (isSignup) {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          className="fixed inset-0 z-[50] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={onClose}
          onKeyDown={(e) => handleKeyDown(e.nativeEvent)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            id="auth-modal-title"
            className="max-w-md w-full max-h-[90dvh] overflow-y-auto bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-heading text-[var(--color-primary)]">
                {mode === "signin" ? "Sign In" : "Create Account"}
              </h2>
              <button onClick={onClose} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
                ×
              </button>
            </div>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-[var(--color-border)] rounded-lg bg-[var(--color-surface)] text-[var(--color-text)] hover:bg-accent transition-colors disabled:opacity-60"
            >
              🔑 Continue with Google
            </button>

            <hr className="my-6 border-[var(--color-border)]" />

            <div className="space-y-3">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-transparent text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-transparent text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
              />
              {mode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-transparent text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                />
              )}
              <button
                onClick={() => handleEmail(mode === "signup")}
                disabled={loading}
                className="w-full px-4 py-3 rounded-full bg-[var(--color-primary)] text-white font-semibold hover:opacity-90 disabled:opacity-60 transition-colors"
              >
                {loading ? "Signing in..." : mode === "signin" ? "Sign In" : "Create Account"}
              </button>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-500 text-center">{error}</p>
            )}

            <p className="mt-6 text-sm text-[var(--color-text-muted)] text-center">
              {mode === "signin"
                ? "Don't have an account?"
                : "Already have an account?"}
              <button
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="ml-1 text-[var(--color-primary)] font-semibold hover:underline"
              >
                {mode === "signin" ? "Create account" : "Sign in"}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
