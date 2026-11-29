"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/ui/cart-provider";
import { X, Mail } from "lucide-react";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, removeItem, setQty, clearCart, total, itemCount } = useCart();

  const whatsAppNumber = "96178702712";

  const buildOrderMessage = useCallback(() => {
    if (items.length === 0) return "Hi Elona's Toys, I'd like to order:";
    const lines = items.map(
      (i) => `${i.name} x${i.qty} - $${(i.price * i.qty).toFixed(2)}`,
    );
    return `Hi Elona's Toys, I'd like to order:\n${lines.join("\n")}\nTotal: $${total.toFixed(2)}`;
  }, [items, total]);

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
            className="max-w-md w-full h-[85dvh] bg-[var(--color-surface)] rounded-t-2xl border border-[var(--color-border)] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
              <h2 id="cart-drawer-title" className="text-xl font-heading text-[var(--color-primary)]">
                Your Cart
              </h2>
              <button onClick={onClose} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-6xl mb-4 block">🧸</span>
                  <h3 className="text-lg font-heading text-[var(--color-primary)] mb-2">
                    Your cart is waiting
                  </h3>
                  <p className="text-[var(--color-text-muted)]">
                    Browse the catalog and add toys to your cart.
                  </p>
                  <Link
                    href="/catalog"
                    className="mt-6 inline-block px-8 py-4 bg-[var(--color-primary)] text-white rounded-full font-semibold hover:opacity-90 transition-colors"
                  >
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="font-semibold text-[var(--color-text)]">
                      {itemCount} item{itemCount > 1 ? "s" : ""}
                    </span>
                    <span className="text-[var(--color-text-muted)] text-sm">
                      Total: <span className="font-bold text-[var(--color-text)]">${total.toFixed(2)}</span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 bg-white/60 rounded-xl p-3 border border-[var(--color-border)]"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt=""
                            width={48}
                            height={48}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-lg bg-[var(--color-border)] flex items-center justify-center text-3xl">
                            🧸
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-[var(--color-text)] line-clamp-1">
                            {item.name}
                          </div>
                          <div className="text-sm text-[var(--color-text-muted)]">
                            ${item.price.toFixed(2)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setQty(item.id, item.qty - 1)}
                            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] rounded hover:bg-[var(--color-surface)]"
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-semibold text-[var(--color-text)]">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => setQty(item.id, item.qty + 1)}
                            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] rounded hover:bg-[var(--color-surface)]"
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            +
                          </button>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded"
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
                    className="w-full py-3 border border-[var(--color-border)] rounded-xl text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors text-sm"
                  >
                    Clear Cart
                  </button>
                </>
              )}
            </div>

            <div className="border-t border-[var(--color-border)] p-6">
              {items.length > 0 && (
                <>
                  <a
                    href={`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(buildOrderMessage())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full px-8 py-4 bg-[#F1C40F] text-black rounded-full font-bold text-center hover:opacity-90 transition-colors flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" /> Checkout via WhatsApp
                  </a>
                  <p className="mt-3 text-xs text-[var(--color-text-muted)] text-center">
                    Or call <a href={`tel:+${whatsAppNumber}`} className="text-[var(--color-primary)] hover:underline font-medium">
                      +961 78 702 712
                    </a>
                    <span className="ml-2">·</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(whatsAppNumber)}
                      className="text-[var(--color-primary)] hover:underline font-medium"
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
