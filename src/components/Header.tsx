"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/i18n/config";

type HeaderProps = {
  locale: Locale;
};

export function Header({ locale }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const pt = locale === "pt";

  const nav = [
    { href: `/${locale}`, label: pt ? "Início" : "Home" },
    { href: `/${locale}/portfolio`, label: pt ? "Portfólio" : "Portfolio" },
    { href: `/${locale}/about`, label: pt ? "Sobre" : "About" },
    { href: `/${locale}/contact`, label: pt ? "Contacto" : "Contact" },
  ];
  const leftNav = nav.slice(0, 2);
  const rightNav = nav.slice(2);

  const alternateLocale = locale === "pt" ? "en" : "pt";
  const alternatePath = pathname.replace(/^\/(pt|en)(?=\/|$)/, `/${alternateLocale}`);

  function isActive(href: string) {
    return pathname === href || (
      href.endsWith("/portfolio") && pathname.startsWith(`${href}/`)
    );
  }

  function renderLinks(items: typeof nav) {
    return items.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        className="site-nav-link eyebrow"
        aria-current={isActive(item.href) ? "page" : undefined}
        onClick={() => setMenuOpen(false)}
      >
        {item.label}
      </Link>
    ));
  }

  return (
    <header className="site-header relative z-50 border-b bg-[#f2efe9]/90">
      <div className="container site-header__inner">
        <nav
          className="site-header__primary site-header__left"
          aria-label={pt ? "Navegação principal" : "Main navigation"}
        >
          {renderLinks(leftNav)}
        </nav>

        <Link
          href={`/${locale}`}
          className="brand-mark"
          aria-label={pt ? "Página inicial SHOTSBYCAPONE" : "SHOTSBYCAPONE home"}
          onClick={() => setMenuOpen(false)}
        >
          <Image
            src="/shotsbycapone-signature.png"
            alt="ShotsbyCapone"
            width={1341}
            height={417}
            className="brand-mark__image"
          />
        </Link>

        <div className="site-header__right">
          <nav
            className="site-header__primary site-header__right-nav"
            aria-label={pt ? "Navegação secundária" : "Secondary navigation"}
          >
            {renderLinks(rightNav)}
          </nav>
          <nav
            className="language-switch eyebrow"
            aria-label={pt ? "Idioma" : "Language"}
          >
            <Link
              href={locale === "pt" ? pathname : alternatePath}
              aria-current={locale === "pt" ? "page" : undefined}
              className={locale === "pt" ? "opacity-100" : "opacity-45 hover:opacity-100"}
              onClick={() => setMenuOpen(false)}
            >
              PT
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={locale === "en" ? pathname : alternatePath}
              aria-current={locale === "en" ? "page" : undefined}
              className={locale === "en" ? "opacity-100" : "opacity-45 hover:opacity-100"}
              onClick={() => setMenuOpen(false)}
            >
              EN
            </Link>
          </nav>

          <button
            type="button"
            className="site-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? (pt ? "Fechar menu" : "Close menu") : (pt ? "Abrir menu" : "Open menu")}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className={`site-menu-toggle__icon ${menuOpen ? "is-open" : ""}`} aria-hidden="true">
              <span className="site-menu-toggle__line site-menu-toggle__line--top" />
              <span className="site-menu-toggle__line site-menu-toggle__line--bottom" />
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-navigation"
          className="mobile-menu"
          aria-label={pt ? "Menu móvel" : "Mobile navigation"}
        >
          <div className="mobile-menu__links">
            {nav.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="serif"
                onClick={() => setMenuOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                <span className="mobile-menu__number">
                  0{index + 1}
                </span>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
