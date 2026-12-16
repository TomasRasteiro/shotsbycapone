import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { ContactForm } from "@/components/ContactForm";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const pt = locale === "pt";

  return (
    <main className="public-site">
      <section className="container py-16 md:py-24">
        <header className="grid gap-8 border-b border-black/15 pb-10 md:grid-cols-[0.7fr_1.3fr] md:items-end md:pb-14">
          <div>
            <p className="eyebrow mb-5 text-[#77736b]">
              {pt ? "05 — Contacto" : "05 — Contact"}
            </p>
            <p className="max-w-xs text-sm leading-7 text-[#77736b]">
              {pt
                ? "Para projetos, colaborações ou apenas para dizer olá."
                : "For projects, collaborations or simply to say hello."}
            </p>
          </div>
          <h1 className="serif text-[clamp(4.5rem,10vw,10rem)] leading-[0.78] tracking-[-0.065em]">
            {pt ? "Vamos falar." : "Let’s talk."}
          </h1>
        </header>

        <div className="grid gap-12 py-12 md:grid-cols-12 md:gap-8 md:py-20">
          <aside className="scroll-reveal md:col-span-3">
            <div className="grid gap-8 text-sm leading-7">
              <div>
                <p className="eyebrow mb-3 text-[#77736b]">Email</p>
                <a
                  className="break-all underline-offset-4 hover:underline"
                  href="mailto:shotsbycapone@gmail.com"
                >
                  shotsbycapone@gmail.com
                </a>
              </div>
              <div>
                <p className="eyebrow mb-3 text-[#77736b]">Instagram</p>
                <a
                  className="underline-offset-4 hover:underline"
                  href="https://www.instagram.com/shotsbycapone/"
                  target="_blank"
                  rel="noreferrer"
                >
                  @shotsbycapone ↗
                </a>
              </div>
              <div>
                <p className="eyebrow mb-3 text-[#77736b]">{pt ? "Localização" : "Location"}</p>
                <p>
                  Lisboa, Portugal
                  <br />
                  {pt ? "Projetos internacionais" : "International projects"}
                </p>
              </div>
            </div>
          </aside>

          <div className="scroll-reveal md:col-span-8 md:col-start-5">
            <p className="serif mb-8 text-3xl tracking-[-0.04em] md:text-4xl">
              {pt ? "Conte-me um pouco sobre o que tem em mente." : "Tell me a little about what you have in mind."}
            </p>
            <div className="border-t border-black/15 pt-7">
              <ContactForm locale={locale} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
