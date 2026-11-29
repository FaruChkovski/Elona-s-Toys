'use client';

import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import { useCallback, useState } from 'react';
import { imagePath } from '@/lib/utils'

/**
 * Clickable gallery: main image + thumbnails + an accessible lightbox overlay.
 * Manages its own open/close state so it can be dropped into a Server Component.
 */
export interface ProductGalleryProps {
  images: string[];
  name: string;
  altPrefix?: string;
}

export function ProductGallery({ images, name, altPrefix = '' }: ProductGalleryProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const validImages = Array.isArray(images) ? images.filter(Boolean).map(imagePath) : [];

  const openLightbox = useCallback((src: string) => setLightboxSrc(src), []);
  const closeLightbox = useCallback(() => setLightboxSrc(null), []);

  const firstImage = validImages[0] ?? null;

  return (
    <div className="space-y-4 lg:col-span-1">
      {/* Main image */}
      <div>
        {firstImage ? (
          <Image
            src={imagePath(firstImage)}
            alt={`${altPrefix}${name}`}
            width={1200}
            height={1200}
            className="w-full h-64 object-cover rounded-2xl border border-[var(--border)] cursor-pointer transition-opacity hover:opacity-90"
            sizes="(max-width: 1024px) 100vw, 50vw"
            onClick={() => firstImage && openLightbox(firstImage)}
          />
        ) : (
          <div className="w-full h-64 rounded-2xl bg-[var(--border)] flex items-center justify-center text-5xl">
            🧸
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {validImages.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {validImages.slice(1).map((img, i) => (
            <Image
              key={i}
              src={img}
              alt=""
              width={300}
              height={300}
              className="w-full h-20 object-cover rounded-lg border border-[var(--border)] hover:opacity-80 transition-opacity cursor-pointer"
              sizes="(max-width: 1024px) 33vw, 15vw"
              onClick={() => openLightbox(img)}
            />
          ))}
        </div>
      )}

      {/* Lightbox overlay */}
      <AnimatePresence>
        {lightboxSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Image zoom"
            onClick={closeLightbox}
            onKeyDown={(e) => {
              if (e.key === 'Escape') closeLightbox();
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="max-h-[85dvh] max-w-[90dvw] object-contain rounded-xl shadow-2xl"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  closeLightbox();
                }}
                className="absolute top-4 right-4 text-white text-2xl"
                aria-label="Close zoom"
              >
                ✕
              </button>
              <Image
                src={lightboxSrc}
                alt={name}
                className="max-h-[85dvh] max-w-[90dvw] object-contain rounded-xl shadow-2xl"
                sizes="(max-width: 1024px) 90vw, 50vw"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
