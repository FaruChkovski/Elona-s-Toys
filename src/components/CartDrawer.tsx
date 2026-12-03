"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { imagePath } from "@/lib/utils"
import { useCart } from "@/components/ui/cart-provider";
import { Button } from "@/components/ui/button";
import { currentUser, getIdToken, onAuthStateChanged } from "@/lib/auth";
import { X, Mail } from "lucide-react";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, removeItem, setQty, clearCart, total, itemCount } = useCart();

  const whatsAppNumber = "96178702712";

  const [signedIn, setSignedIn] = useState(() => !!currentUser());
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ orderId: string; total: number } | null>(
    null,
  );

  useEffect(() => {
    return onAuthStateChanged((user) => setSignedIn(!!user));
  }, []);

  const buildOrderMessage = useCallback(() => {
    if (items.length === 0) return "Hi Elona's Toys, I'd like to order:";
    const lines = items.map(
      (i) => `${i.name} x${i.qty} - $${(i.price * i.qty).toFixed(2)}`,
    );
    return `Hi Elona's Toys, I'd like to order:\n${lines.join("\n")}\nTotal: $${total.toFixed(2)}`;
  }, [items, total]);

  const placeOrder = useCallback(async () => {
    setPlacing(true);
    setError(null);
    setConfirmation(null);
    try {
      const token = await getIdToken(true);
      if (!token) {
        setError("Please sign in to place an order.");
        return;
      }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: items.map(({ id, qty }) => ({ id, qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        clearCart();
        setConfirmation({ orderId: data.orderId, total: data.total });
      } else {
        setError(data.error ?? "Could not place your order. Please try again.");
      }
    } catch {
      setError("Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }, [items, clearCart]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[55] flex items-end justify-end bg-black/40 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
          }}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="max-w-md w-full h-[85dvh] bg-[var(--surface)] rounded-t-2xl border border-[var(--border)] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <h2 id="cart-drawer-title" className="text-xl font-fredoka font-bold text-[var(--ink)]">
                Your Cart
              </h2>
              <button onClick={onClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <h3 className="text-lg font-fredoka font-bold text-[var(--ink)] mb-2">
                    Your cart is waiting
                  </h3>
                  <p className="text-[var(--ink-muted)]">
                    Browse the catalog and add toys to your cart.
                  </p>
                  <Link
                    href="/catalog"
                    className="mt-6 inline-block px-8 py-4 bg-[var(--purple-primary)] text-white rounded-full font-semibold hover:bg-[var(--purple-dark)] transition-colors"
                  >
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="font-semibold text-[var(--ink)]">
                      {itemCount} item{itemCount > 1 ? "s" : ""}
                    </span>
                    <span className="text-[var(--ink-muted)] text-sm">
                      Total: <span className="font-bold text-[var(--ink)]">${total.toFixed(2)}</span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 bg-white/60 rounded-xl p-3 border border-[var(--border)]"
                      >
                        {item.image ? (
                          <Image
                            src={imagePath(item.image)}
                            alt=""
                            width={48}
                            height={48}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-[var(--border)] flex items-center justify-center text-3xl">
                            🧸
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-[var(--ink)] line-clamp-1">
                            {item.name}
                          </div>
                          <div className="text-sm text-[var(--ink-muted)]">
                            ${item.price.toFixed(2)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setQty(item.id, item.qty - 1)}
                            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--purple-primary)] rounded hover:bg-[var(--bg-tint)]"
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-semibold text-[var(--ink)]">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => setQty(item.id, item.qty + 1)}
                            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--purple-primary)] rounded hover:bg-[var(--bg-tint)]"
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            +
                          </button>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-[var(--sale-red)] hover:bg-[var(--sale-red)]/10 rounded"
                            aria-label={`Remove ${item.name}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={clearCart}
                    className="w-full py-3 border border-[var(--border)] rounded-xl text-[var(--ink)] hover:bg-[var(--bg-tint)] transition-colors text-sm"
                  >
                    Clear Cart
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-[var(--border)] p-6">
              {items.length > 0 && (
                <>
                  {confirmation && (
                    <div className="mb-4 rounded-xl border border-[var(--success)] bg-[var(--success)]/10 p-3 text-sm text-[var(--ink)]">
                      Order placed! <span className="font-semibold">#{confirmation.orderId}</span>{" "}
                      · ${confirmation.total.toFixed(2)}
                    </div>
                  )}
                  {error && (
                    <p className="mb-4 text-sm text-[var(--sale-red)]">{error}</p>
                  )}
                  {signedIn && (
                    <Button
                      variant="default"
                      size="full"
                      className="mb-3"
                      onClick={placeOrder}
                      disabled={placing}
                    >
                      {placing ? "Placing order…" : "Place Order"}
                    </Button>
                  )}
                  <a
                    href={`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(buildOrderMessage())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full px-8 py-4 bg-[var(--berry-accent)] text-white rounded-full font-bold text-center hover:bg-[var(--purple-dark)] transition-colors flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" /> Checkout via WhatsApp
                  </a>
                  <p className="mt-3 text-xs text-[var(--ink-muted)] text-center">
                    Or call <a href={`tel:+${whatsAppNumber}`} className="text-[var(--purple-primary)] hover:underline font-medium">
                      +961 78 702 712
                    </a>
                    <span className="ml-2">·</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(whatsAppNumber)}
                      className="text-[var(--purple-primary)] hover:underline font-medium"
                    >
                      Copy number
                    </button>
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
