(() => {
  try {
    const pathname = window.location.pathname;
    const isPublicRoute = /^\/(pt|en)(?:\/|$)/.test(pathname);
    if (!isPublicRoute) return;

    const lastPath = window.sessionStorage.getItem("shotsbycapone-last-path");
    window.__shotsbycaponePreviousPath = lastPath;
    const isHome = /^\/(pt|en)\/?$/.test(pathname);
    const isReturningHome = isHome && lastPath !== null && !/^\/(pt|en)\/?$/.test(lastPath);
    const hasSeenWelcome =
      window.sessionStorage.getItem("shotsbycapone-welcome-seen") === "true";

    if (!hasSeenWelcome) {
      window.sessionStorage.setItem("shotsbycapone-welcome-seen", "true");
    }
    if (hasSeenWelcome && !isReturningHome) {
      document.documentElement.setAttribute("data-welcome-skip", "true");
    }

    window.sessionStorage.setItem("shotsbycapone-last-path", pathname);
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) {
      throw error;
    }
  }
})();
