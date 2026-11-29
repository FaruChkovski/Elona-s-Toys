"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

const IMAGE_WIDTH = 1344;
const IMAGE_HEIGHT = 672;

type Toy = {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
  tilt: number;
};

// Source-image pixel rects (toy boxes plus 5px padding) from
// scripts/generate-hero-sprites.py. Keep the two in sync.
const TOYS: Toy[] = [
  { src: "/images/toys/blocks.png", x: 585, y: 154, width: 116, height: 114, ampX: 5, ampY: 9, speed: 0.85, phase: 0.4, tilt: 0.012 },
  { src: "/images/toys/boat.png", x: 708, y: 77, width: 154, height: 191, ampX: 5, ampY: 11, speed: 0.72, phase: 1.6, tilt: 0.011 },
  { src: "/images/toys/monkey.png", x: 824, y: 99, width: 165, height: 223, ampX: 6, ampY: 12, speed: 0.68, phase: 2.7, tilt: 0.014 },
  { src: "/images/toys/ball.png", x: 985, y: 152, width: 124, height: 117, ampX: 7, ampY: 13, speed: 1.02, phase: 0.9, tilt: 0.016 },
  { src: "/images/toys/rabbit.png", x: 1065, y: 23, width: 151, height: 301, ampX: 4, ampY: 8, speed: 0.63, phase: 3.4, tilt: 0.009 },
  { src: "/images/toys/car.png", x: 1189, y: 182, width: 66, height: 87, ampX: 4, ampY: 8, speed: 0.95, phase: 2.1, tilt: 0.012 },
  { src: "/images/toys/dinosaur.png", x: 101, y: 381, width: 195, height: 198, ampX: 5, ampY: 10, speed: 0.7, phase: 1.1, tilt: 0.011 },
  { src: "/images/toys/duck.png", x: 266, y: 451, width: 128, height: 144, ampX: 6, ampY: 12, speed: 0.92, phase: 2.4, tilt: 0.014 },
  { src: "/images/toys/robot-dog.png", x: 324, y: 350, width: 195, height: 230, ampX: 4, ampY: 8, speed: 0.66, phase: 4.0, tilt: 0.009 },
  { src: "/images/toys/pig.png", x: 481, y: 452, width: 137, height: 130, ampX: 6, ampY: 11, speed: 0.88, phase: 0.2, tilt: 0.015 },
  { src: "/images/toys/tiger.png", x: 606, y: 385, width: 179, height: 194, ampX: 5, ampY: 10, speed: 0.74, phase: 3.1, tilt: 0.01 },
  { src: "/images/toys/giraffe.png", x: 757, y: 363, width: 173, height: 222, ampX: 4, ampY: 9, speed: 0.61, phase: 5.0, tilt: 0.008 },
  { src: "/images/toys/rings.png", x: 853, y: 368, width: 88, height: 163, ampX: 5, ampY: 9, speed: 1.05, phase: 1.9, tilt: 0.013 },
  { src: "/images/toys/frog.png", x: 920, y: 393, width: 149, height: 188, ampX: 6, ampY: 12, speed: 0.8, phase: 4.6, tilt: 0.014 },
  { src: "/images/toys/horse.png", x: 1052, y: 332, width: 143, height: 225, ampX: 4, ampY: 8, speed: 0.65, phase: 2.9, tilt: 0.009 },
  { src: "/images/toys/octopus.png", x: 1089, y: 452, width: 166, height: 140, ampX: 6, ampY: 11, speed: 0.9, phase: 0.7, tilt: 0.015 },
];

type CachedToy = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  baseX: number;
  baseY: number;
  spec: Toy;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = src;
  });
}

export function HeroCanvas({
  active = true,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeRef.current = active;
    syncRef.current?.();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let disposed = false;
    let frame = 0;
    let running = false;
    let ready = false;
    let lastTime = 0;
    let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let backdrop: HTMLImageElement | null = null;
    let backdropCache: HTMLCanvasElement | null = null;
    let cachedToys: CachedToy[] = [];
    let scale = 1;
    let dpr = 1;
    const sprites: (HTMLImageElement | null)[] = TOYS.map(() => null);

    // Decode and scale once per resize. The frame loop only blits bitmaps,
    // which is what keeps the animation smooth on lower-powered devices.
    const prepare = () => {
      if (disposed || !canvas.width || !canvas.height) return;
      const cssWidth = canvas.width / dpr;
      const cssHeight = canvas.height / dpr;
      scale = Math.max(cssWidth / IMAGE_WIDTH, cssHeight / IMAGE_HEIGHT);
      const dx = (cssWidth - IMAGE_WIDTH * scale) / 2;
      const dy = (cssHeight - IMAGE_HEIGHT * scale) / 2;

      if (backdrop) {
        const cache = document.createElement("canvas");
        cache.width = canvas.width;
        cache.height = canvas.height;
        const cacheCtx = cache.getContext("2d");
        if (cacheCtx) {
          cacheCtx.imageSmoothingQuality = "high";
          cacheCtx.drawImage(
            backdrop,
            dx * dpr,
            dy * dpr,
            IMAGE_WIDTH * scale * dpr,
            IMAGE_HEIGHT * scale * dpr,
          );
          backdropCache = cache;
        }
      }

      cachedToys = TOYS.flatMap((spec, index) => {
        const sprite = sprites[index];
        if (!sprite) return [];
        const width = Math.max(1, Math.ceil(spec.width * scale * dpr));
        const height = Math.max(1, Math.ceil(spec.height * scale * dpr));
        const cache = document.createElement("canvas");
        cache.width = width;
        cache.height = height;
        const cacheCtx = cache.getContext("2d");
        if (!cacheCtx) return [];
        cacheCtx.imageSmoothingQuality = "high";
        cacheCtx.drawImage(sprite, 0, 0, width, height);
        return [{
          canvas: cache,
          width,
          height,
          baseX: (dx + (spec.x + spec.width / 2) * scale) * dpr,
          baseY: (dy + (spec.y + spec.height / 2) * scale) * dpr,
          spec,
        }];
      });
      ready = !!backdropCache;
    };

    const draw = (time: number) => {
      if (disposed || !ready || !backdropCache) return;
      lastTime = time;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(backdropCache, 0, 0);
      if (reduced) return;

      const t = time / 1000;
      const motionScale = scale * dpr;
      ctx.imageSmoothingQuality = "medium";
      for (const toy of cachedToys) {
        const { spec } = toy;
        const offsetX = Math.sin(t * spec.speed + spec.phase) * spec.ampX * motionScale;
        const offsetY = Math.cos(t * spec.speed * 1.15 + spec.phase) * spec.ampY * motionScale;
        const tilt = Math.sin(t * spec.speed * 0.8 + spec.phase) * spec.tilt;

        ctx.save();
        ctx.translate(toy.baseX + offsetX, toy.baseY + offsetY);
        ctx.rotate(tilt);
        ctx.drawImage(toy.canvas, -toy.width / 2, -toy.height / 2);
        ctx.restore();
      }
    };

    const tick = (time: number) => {
      if (!running || disposed) return;
      draw(time);
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      const shouldRun =
        !disposed && !reduced && !document.hidden && ready && activeRef.current;
      if (shouldRun && !running) {
        running = true;
        frame = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(frame);
        draw(lastTime || 0);
      }
    };

    syncRef.current = sync;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      // Capping DPR on wide heroes keeps the per-frame fill rate sane.
      dpr = Math.min(window.devicePixelRatio || 1, rect.width > 1200 ? 1.5 : 2);
      const width = Math.round(rect.width * dpr);
      const height = Math.round(rect.height * dpr);
      if (width === canvas.width && height === canvas.height) return;
      canvas.width = width;
      canvas.height = height;
      prepare();
      draw(lastTime || 0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      sync();
      if (reduced) draw(0);
    };
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", sync);

    Promise.all([
      loadImage("/images/elonas-toys-bg.png"),
      ...TOYS.map((toy) => loadImage(toy.src)),
    ])
      .then(([plate, ...loaded]) => {
        if (disposed) return;
        backdrop = plate;
        loaded.forEach((image, index) => {
          sprites[index] = image;
        });
        prepare();
        draw(performance.now());
        sync();
      })
      .catch(() => {
        // Text and CTAs still render if an asset fails to load.
      });

    return () => {
      disposed = true;
      running = false;
      syncRef.current = null;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    />
  );
}
