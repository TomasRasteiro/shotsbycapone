"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type TouchEvent as ReactTouchEvent,
} from "react";
import type { Locale } from "@/i18n/config";

type GalleryImage = {
  id: string;
  src: string;
  altPt: string;
  altEn: string;
  titlePt?: string;
  titleEn?: string;
  descriptionPt?: string;
  descriptionEn?: string;
};

type GalleryLightboxProps = {
  images: GalleryImage[];
  locale: Locale;
};

export function GalleryLightbox({ images, locale }: GalleryLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const pt = locale === "pt";
  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((index) => index === null ? 0 : (index + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((index) => index === null ? 0 : (index - 1 + images.length) % images.length);
      } else if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [images.length, isOpen]);

  function openAt(index: number) {
    setActiveIndex(index);
  }

  function moveBy(delta: -1 | 1) {
    setActiveIndex((index) => index === null ? 0 : (index + delta + images.length) % images.length);
  }

  function handleTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(endX - startX) < 48) return;
    moveBy(endX < startX ? 1 : -1);
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-6">
        {images.map((image, index) => {
          const title = pt ? image.titlePt : image.titleEn;
          const description = pt ? image.descriptionPt : image.descriptionEn;
          const layout = index % 5 === 0
            ? "col-span-2 md:col-span-7"
            : index % 5 === 1
              ? "col-span-1 md:col-span-5 md:mt-28"
              : "col-span-1 md:col-span-4";
          const aspect = index % 5 === 0
            ? "aspect-[1/1] md:aspect-[0.92]"
            : index % 5 === 1
              ? "aspect-[0.72] md:aspect-[0.76]"
              : "aspect-[0.76] md:aspect-[0.9]";

          return (
            <figure key={image.id} className={`group ${layout}`}>
              <button
                type="button"
                className={`image-frame block w-full ${aspect}`}
                onClick={() => openAt(index)}
                aria-label={pt ? `Ampliar fotografia ${index + 1}` : `Expand photograph ${index + 1}`}
              >
                <Image
                  src={image.src}
                  alt={pt ? image.altPt : image.altEn}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 58vw, 52vw"
                  className="object-cover"
                />
              </button>
              {title || description ? (
                <figcaption className="space-y-1 pt-3">
                  {title ? <p className="text-sm">{title}</p> : null}
                  {description ? <p className="text-xs text-[#77736b]">{description}</p> : null}
                </figcaption>
              ) : null}
            </figure>
          );
        })}
      </div>

      {activeIndex !== null ? (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#171716]/[0.98] px-4 pb-8 pt-16 text-[#f8f6f1] md:px-12 md:pb-10 md:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label={pt ? "Fotografia ampliada" : "Expanded photograph"}
          onClick={() => setActiveIndex(null)}
        >
          <button
            ref={closeButtonRef}
            type="button"
            className="absolute right-5 top-5 border-b border-white/35 pb-2 text-[10px] font-bold uppercase tracking-[0.17em] transition-opacity hover:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 md:right-10 md:top-8"
            onClick={() => setActiveIndex(null)}
          >
            {pt ? "Fechar" : "Close"} <span aria-hidden="true">×</span>
          </button>

          <div
            className="relative min-h-0 w-full max-w-[1500px] flex-1"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <Image
              src={images[activeIndex].src}
              alt={pt ? images[activeIndex].altPt : images[activeIndex].altEn}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>

          <div className="mt-4 flex w-full max-w-[1500px] items-center justify-between gap-4">
            <button
              type="button"
              className="editorial-link border-white/35 text-[9px] text-white/80"
              onClick={(event) => {
                event.stopPropagation();
                moveBy(-1);
              }}
            >
              <span aria-hidden="true">←</span> {pt ? "Anterior" : "Previous"}
            </button>
            <p className="eyebrow shrink-0 text-white/55" aria-live="polite">
              {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              className="editorial-link border-white/35 text-[9px] text-white/80"
              onClick={(event) => {
                event.stopPropagation();
                moveBy(1);
              }}
            >
              {pt ? "Seguinte" : "Next"} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
