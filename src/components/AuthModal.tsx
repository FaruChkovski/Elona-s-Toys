"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { signInWithGoogle, signInWithEmail, signUpWithEmail, authErrorMessage } from "@/lib/auth";
import { lockScroll, trapFocus } from "@/components/ui/overlay-utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type AuthUser = { name?: string | null; email?: string | null } | null;

export function AuthModal({
  open,
  onClose,
  user,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  user?: AuthUser;
  onSignOut?: () => void | Promise<void>;
}) {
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
    const restore = trapFocus(modalRef.current, onClose);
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
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const handleEmail = async (isSignup: boolean) => {
    setLoading(true);
    setError("");
    try {
      if (isSignup) {
        await signUpWithEmail(email, password, name);
      } else {
        await signInWithEmail(email, password);
      }
      onClose();
    } catch (e: unknown) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOutClick = async () => {
    try {
      await onSignOut?.();
    } finally {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        ref={modalRef}
        className="max-w-md w-full max-h-[90dvh] overflow-y-auto rounded-2xl p-6 shadow-2xl border border-[var(--border)] bg-[var(--surface)]"
        showCloseButton
      >
        {user ? (
          <>
            <DialogHeader className="mb-6">
              <div>
                <DialogTitle className="text-xl font-fredoka font-bold text-[var(--ink)] leading-none">
                  Account
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-[var(--ink-muted)]">
                  Signed in as {user.email ?? "your account"}.
                </DialogDescription>
              </div>
              <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-md hover:bg-[var(--bg-tint)]">
                ×
              </button>
            </DialogHeader>
            <button
              onClick={handleSignOutClick}
              disabled={loading}
              className="w-full px-4 py-3 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--ink)] font-semibold hover:bg-[var(--bg-tint)] transition-colors disabled:opacity-60"
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <DialogHeader className="flex justify-between items-center mb-6">
              <div>
                <DialogTitle className="text-xl font-fredoka font-bold text-[var(--ink)] leading-none">
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-[var(--ink-muted)]">
                  {mode === "signin"
                    ? "Welcome back. Sign in to your account."
                    : "Create your account to start shopping."}
                </DialogDescription>
              </div>
              <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 rounded-md hover:bg-[var(--bg-tint)]">
                ×
              </button>
            </DialogHeader>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-[var(--border)] rounded-lg bg-[var(--bg-subtle)] text-[var(--ink)] hover:bg-[var(--bg-tint)] transition-colors disabled:opacity-60"
            >
              🔑 Continue with Google
            </button>

            <hr className="my-6 border-[var(--border)]" />

            <div className="space-y-3">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-transparent text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--purple-primary)]"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-transparent text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--purple-primary)]"
              />
              {mode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-transparent text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--purple-primary)]"
                />
              )}
              <button
                onClick={() => handleEmail(mode === "signup")}
                disabled={loading}
                className="w-full px-4 py-3 rounded-full bg-[var(--purple-primary)] text-white font-semibold hover:bg-[var(--purple-dark)] disabled:opacity-60 transition-colors"
              >
                {loading ? "Signing in..." : mode === "signin" ? "Sign In" : "Create Account"}
              </button>
            </div>

            {error && (
              <p className="mt-3 text-sm text-[var(--sale-red)] text-center">{error}</p>
            )}

            <p className="mt-6 text-sm text-[var(--ink-muted)] text-center">
              {mode === "signin"
                ? "Don't have an account?"
                : "Already have an account?"}
              <button
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="ml-1 text-[var(--purple-primary)] font-semibold hover:underline"
              >
                {mode === "signin" ? "Create account" : "Sign in"}
              </button>
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}