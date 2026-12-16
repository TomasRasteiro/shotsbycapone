import Link from "next/link";
import type { Locale } from "@/i18n/config";

type FooterProps = {
  locale: Locale;
};

export function Footer({ locale }: FooterProps) {
  const pt = locale === "pt";

  return (
    <footer className="site-footer mt-0">
      <div className="container">
        <div className="site-footer__lead">
          <div>
            <p className="eyebrow mb-5 text-white/55">
              {pt ? "Tem um projeto em mente?" : "Have a project in mind?"}
            </p>
            <h2 className="serif max-w-4xl text-[clamp(3.5rem,8vw,8rem)] leading-[0.86] tracking-[-0.06em]">
              {pt ? "Vamos conversar." : "Let’s make it."}
            </h2>
          </div>
          <Link
            href={`/${locale}/contact`}
            className="editorial-link w-fit border-white/60 text-xs"
          >
            {pt ? "Entrar em contacto" : "Get in touch"} <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="site-footer__main">
          <div className="site-footer__brand">
            <Link href={`/${locale}`} className="serif text-xl font-semibold tracking-[0.08em]">
              SHOTSBYCAPONE
            </Link>
            <p className="mt-3 text-xs leading-6 text-white/55">
              {pt
                ? "Fotografia editorial. Lisboa, Portugal."
                : "Editorial photography. Lisbon, Portugal."}
            </p>
          </div>

          <div className="site-footer__contact text-xs">
            <p className="eyebrow mb-1 text-white/45">{pt ? "Contacto" : "Contact"}</p>
            <a href="mailto:shotsbycapone@gmail.com">shotsbycapone@gmail.com</a>
            <a href="https://www.instagram.com/shotsbycapone/" target="_blank" rel="noreferrer">
              Instagram ↗
            </a>
          </div>

          <div className="site-footer__language text-xs">
            <p className="eyebrow text-white/45">{pt ? "Idioma" : "Language"}</p>
            <div className="site-footer__language-row">
              <Link href="/pt" className={pt ? "text-white" : "text-white/45"}>
                PT
              </Link>
              <span aria-hidden="true" className="text-white/35">/</span>
              <Link href="/en" className={!pt ? "text-white" : "text-white/45"}>
                EN
              </Link>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {new Date().getFullYear()} SHOTSBYCAPONE</span>
          <span>Lisboa · Portugal</span>
        </div>
      </div>
    </footer>
  );
}
