"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type HeroSlide = {
  src: string;
  alt: string;
};

export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlideIndex = slides.length ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length < 2) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval: number | undefined;

    const updateInterval = () => {
      if (interval !== undefined) window.clearInterval(interval);
      if (reducedMotion.matches) return;

      interval = window.setInterval(() => {
        setActiveIndex((index) => (index + 1) % slides.length);
      }, 6500);
    };

    updateInterval();
    reducedMotion.addEventListener("change", updateInterval);
    return () => {
      if (interval !== undefined) window.clearInterval(interval);
      reducedMotion.removeEventListener("change", updateInterval);
    };
  }, [slides.length]);

  if (!slides.length) {
    return <div className="hero-slideshow hero-slideshow--empty" aria-hidden="true" />;
  }

  return (
    <div className="hero-slideshow">
      {slides.map((slide, index) => {
        const active = index === activeSlideIndex;
        return (
          <Image
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            fill
            sizes="(max-width: 767px) 100vw, 900px"
            preload={index === 0}
            className="hero-slideshow__image"
            data-active={active}
            aria-hidden={!active}
          />
        );
      })}
    </div>
  );
}
