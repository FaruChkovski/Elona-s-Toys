"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { HeroCanvas } from "@/components/ui/hero-canvas";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    title: "Elona's Toys",
    description: "Your One-Stop Kids Store — Toys & Essentials — Quality You Can Trust",
    primary: { label: "Shop Toys", href: "/catalog" },
    secondary: { label: "WhatsApp Us", href: "https://wa.me/96178702712", external: true },
  },
  {
    title: "Toys for every explorer",
    description: "From building blocks to cuddly friends — delivered anywhere in Lebanon.",
    primary: { label: "Shop Toys", href: "/catalog" },
    secondary: { label: "Delivery Info", href: "/delivery" },
  },
  {
    title: "Save the toys you love",
    description: "Keep favourites on your watchlist and grab them when they go on offer.",
    primary: { label: "Browse Watchlist", href: "/watchlist" },
    secondary: { label: "Shop Toys", href: "/catalog" },
  },
];

const subscribeToMotion = (onChange: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const getMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getServerMotionSnapshot = () => false;

export function HeroCarousel() {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const pausedRef = useRef(false);
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    getMotionSnapshot,
    getServerMotionSnapshot,
  );

  const onSelect = useCallback(() => {
    if (api) setSelected(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  useEffect(() => {
    if (!api || reduced) return;
    const timer = window.setInterval(() => {
      if (!pausedRef.current) api.scrollNext();
    }, 6500);
    return () => window.clearInterval(timer);
  }, [api, reduced]);

  return (
    <section
      className="relative flex h-[100dvh] items-center justify-center overflow-hidden px-4 py-10 md:px-12"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
      onFocusCapture={() => { pausedRef.current = true; }}
      onBlurCapture={() => { pausedRef.current = false; }}
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true, duration: 38 }}
        className="relative mx-auto w-full max-w-6xl"
        aria-label="Elona's Toys highlights"
      >
        <CarouselContent className="h-full">
          {SLIDES.map((slide, index) => (
            <CarouselItem key={slide.title} className="relative flex items-center justify-center px-1 py-0 h-full">
              <div className="relative h-full w-full min-h-[420px] overflow-hidden rounded-[28px] border border-[var(--purple-primary)]/30 bg-[var(--surface)] shadow-[0_20px_60px_rgba(0,0,0,0.25)] sm:min-h-[480px] md:min-h-[540px] lg:h-[calc(100dvh-10rem)] lg:min-h-[540px]">
                <HeroCanvas active={selected === index} />
                <div className="absolute inset-0 bg-[var(--hero-image-scrim)]" aria-hidden="true" />
                <div className="relative z-10 flex h-full flex-col items-center justify-end pb-32 px-6 text-center">
                  <h2 className="mb-6 bg-gradient-to-r from-[var(--purple-soft)] to-[var(--purple-primary)] bg-clip-text font-fredoka text-4xl font-bold tracking-tighter text-transparent drop-shadow-[0_2px_12px_rgba(0,0,0,0.25)] md:text-6xl">
                    {slide.title}
                  </h2>
                  <p className="mx-auto mb-10 w-full text-lg font-medium text-[var(--ink)] drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)] md:text-xl">
                    {slide.description}
                  </p>
                  <div className="flex flex-col justify-center gap-4 sm:flex-row">
                  <Button asChild variant="default" size="lg" className="rounded-[28px]">
                    <Link href={slide.primary.href}>{slide.primary.label}</Link>
                  </Button>
                  <Button asChild variant="accent" size="lg" className="rounded-[28px]">
                    {"external" in slide.secondary && slide.secondary.external ? (
                      <a href={slide.secondary.href} target="_blank" rel="noopener noreferrer">
                        {slide.secondary.label}
                      </a>
                    ) : (
                      <Link href={slide.secondary.href}>{slide.secondary.label}</Link>
                    )}
                  </Button>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-3" role="tablist" aria-label="Choose a slide">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    role="tab"
                    aria-selected={selected === i}
                    aria-label={`Go to slide ${i + 1}: ${s.title}`}
                    onClick={() => api?.scrollTo(i)}
                    className={cn(
                      "h-3 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
                      selected === i
                        ? "w-10 bg-[var(--purple-soft)] shadow-[0_0_10px_var(--purple-soft)]"
                        : "w-3 bg-[var(--ink-muted)]/40 hover:bg-[var(--ink-muted)]/80",
                    )}
                  />
                ))}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Arrows hug the card edges. The wrapper's inset-y-0 + my-auto already
            centres them vertically against the stretched slide height; adding
            top-1/2/-translate-y here double-centres them against the section
            and pushes them below the card. */}
        <CarouselPrevious
          variant="outline"
          size="icon"
          className="left-2 z-10 rounded-[28px] border-[var(--purple-primary)]/50 bg-[var(--bg-page)]/70 text-[var(--ink)] backdrop-blur hover:bg-[var(--bg-tint)]/90 md:-left-12"
        />
        <CarouselNext
          variant="outline"
          size="icon"
          className="right-2 z-10 rounded-[28px] border-[var(--purple-primary)]/50 bg-[var(--bg-page)]/70 text-[var(--ink)] backdrop-blur hover:bg-[var(--bg-tint)]/90 md:-right-12"
        />
      </Carousel>
    </section>
  );
}
