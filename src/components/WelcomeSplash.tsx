"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type AnimationEvent } from "react";

const STORAGE_KEY = "shotsbycapone-welcome-seen";
const LAST_PATH_KEY = "shotsbycapone-last-path";

declare global {
  interface Window {
    __shotsbycaponePreviousPath?: string | null;
  }
}

function isHomePath(pathname: string) {
  return /^\/(pt|en)\/?$/.test(pathname);
}

export function WelcomeSplash({ locale }: { locale: "pt" | "en" }) {
  const pathname = usePathname();
  const previousPath = useRef<string | null>(null);
  const [visible, setVisible] = useState(true);
  const [animationRun, setAnimationRun] = useState(0);

  const dismiss = useCallback(() => {
    document.documentElement.dataset.welcomeSkip = "true";
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError")) {
        throw error;
      }
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    let storedPath: string | null = null;
    try {
      storedPath = window.sessionStorage.getItem(LAST_PATH_KEY);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError")) {
        throw error;
      }
    }

    const prepaintPath = "__shotsbycaponePreviousPath" in window
      ? window.__shotsbycaponePreviousPath ?? null
      : storedPath;
    const previous = previousPath.current ?? prepaintPath;
    if (isHomePath(pathname) && previous && !isHomePath(previous)) {
      document.documentElement.removeAttribute("data-welcome-skip");
      setVisible(true);
      setAnimationRun((run) => run + 1);
    }

    previousPath.current = pathname;
    try {
      window.sessionStorage.setItem(LAST_PATH_KEY, pathname);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "SecurityError")) {
        throw error;
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (!visible || document.documentElement.dataset.welcomeSkip === "true") {
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => dismiss(), reducedMotion ? 1500 : 2400);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [animationRun, dismiss, visible]);

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && event.animationName === "welcome-splash-dismiss") {
      dismiss();
    }
  }

  return (
    <div
      key={animationRun}
      className="welcome-splash"
      data-visible={visible}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      onAnimationEnd={handleAnimationEnd}
    >
      <div className="welcome-splash__inner">
        <h1 className="welcome-splash__wordmark" data-animating={visible}>
          <Image
            src="/shotsbycapone-signature.png"
            alt="SHOTSBYCAPONE"
            width={1341}
            height={417}
            priority
            className="welcome-splash__logo"
          />
        </h1>
        <button
          type="button"
          className="welcome-splash__skip"
          onClick={dismiss}
          aria-label={locale === "pt" ? "Saltar introdução" : "Skip introduction"}
        >
          {locale === "pt" ? "Saltar introdução" : "Skip intro"}
        </button>
      </div>
    </div>
  );
}
