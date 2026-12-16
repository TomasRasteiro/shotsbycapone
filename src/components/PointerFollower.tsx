"use client";

import { useEffect, useRef } from "react";

export function PointerFollower() {
  const followerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const follower = followerRef.current;
    if (!finePointer.matches || !follower) return;

    let animationFrame = 0;
    const moveFollower = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        follower.style.transform =
          `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
        follower.dataset.visible = "true";
      });
    };

    window.addEventListener("pointermove", moveFollower, { passive: true });
    return () => {
      window.removeEventListener("pointermove", moveFollower);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <span ref={followerRef} className="pointer-follower" aria-hidden="true" />;
}
