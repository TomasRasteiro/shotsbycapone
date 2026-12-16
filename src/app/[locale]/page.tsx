import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isLocale, type Locale } from "@/i18n/config";
import {
  getPublishedCategories,
  getPublishedHomepagePhotographs,
} from "@/lib/content";
import { HeroSlideshow, type HeroSlide } from "@/components/HeroSlideshow";
import { InstagramStrip } from "@/components/InstagramStrip";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale;
  const pt = typedLocale === "pt";
  const categories = await getPublishedCategories();
  const homepagePhotographs = await getPublishedHomepagePhotographs(
    categories.map((category) => category.id),
  );
  const heroSlides: HeroSlide[] = homepagePhotographs.map((photograph) => ({
    src: photograph.imageUrl,
    alt:
      photograph.title?.[typedLocale] ||
      photograph.description?.[typedLocale] ||
      (pt ? "Fotografia selecionada" : "Selected photograph"),
  }));

  return (
    <main className="public-site">
      <section className="hero-grid container">
        <div className="hero-copy reveal">
          <p className="eyebrow mb-7 text-[#77736b]">
            {pt ? "Fotografia editorial · Lisboa, Portugal" : "Editorial photography · Lisbon, Portugal"}
          </p>
        </div>

        <div className="hero-image image-frame scroll-reveal">
          <HeroSlideshow slides={heroSlides} />
        </div>
        <div className="hero-caption scroll-reveal">
          <Link href={`/${locale}/portfolio`} className="editorial-link">
            {pt ? "Explorar portfólio" : "Explore portfolio"} <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <InstagramStrip locale={typedLocale} />
      </section>

      <section className="container pb-24 md:pb-36" id="selected-work">
        <div className="section-kicker mb-9 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-[#77736b]">{pt ? "01 — Trabalho" : "01 — Work"}</p>
            <h2 className="serif mt-4 text-4xl tracking-[-0.04em] md:text-6xl">
              {pt ? "Histórias em imagens" : "Stories in frames"}
            </h2>
          </div>
          <Link href={`/${locale}/portfolio`} className="editorial-link hidden sm:inline-flex">
            {pt ? "Ver portfólio" : "View portfolio"} <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {categories.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-12 md:gap-x-6 md:gap-y-12">
            {categories.slice(0, 3).map((category, index) => {
              const name = pt ? category.name.pt : category.name.en;
              const description = pt ? category.description?.pt : category.description?.en;
              return (
                <Link
                  key={category.id}
                  href={`/${locale}/portfolio/${category.slug}`}
                  className={`category-card group scroll-reveal ${index === 0 ? "col-span-2 md:col-span-7" : index === 1 ? "col-span-1 md:col-span-4 md:col-start-9" : "col-span-1 md:col-span-5 md:col-start-3"}`}
                >
                  <div className="category-card__image image-frame">
                    {category.coverImageUrl ? (
                      <Image
                        src={category.coverImageUrl}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 58vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-end bg-gradient-to-br from-[#d9d2c6] via-[#eee9df] to-[#c3b9aa] p-5">
                        <span className="serif text-3xl">{name}</span>
                      </div>
                    )}
                  </div>
                  <div className="category-card__caption flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow mb-2 text-[#77736b]">
                        {String(index + 1).padStart(2, "0")} / {String(categories.length).padStart(2, "0")}
                      </p>
                      <h3 className="serif text-3xl leading-none tracking-[-0.035em] md:text-4xl">
                        {name}
                      </h3>
                      {description ? (
                        <p className="mt-3 max-w-sm text-xs leading-6 text-[#77736b]">
                          {description}
                        </p>
                      ) : null}
                    </div>
                    <span className="editorial-link shrink-0 border-0 pb-0">
                      {pt ? "Ver" : "View"} <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="portfolio-empty-rule" aria-hidden="true" />
        )}

        <Link
          href={`/${locale}/portfolio`}
          className={`editorial-link mt-7 ${categories.length ? "sm:hidden" : ""}`}
        >
          {pt ? "Ver portfólio" : "View portfolio"} <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section className="story-panel">
        <div className="container grid gap-10 py-20 md:grid-cols-12 md:gap-8 md:py-32">
          <p className="eyebrow text-white/55 md:col-span-3">
            {pt ? "02 — Abordagem" : "02 — Approach"}
          </p>
          <div className="story-panel__copy md:col-span-8 md:col-start-5">
            <h2 className="serif text-[clamp(2.8rem,5.5vw,6rem)] leading-[0.93] tracking-[-0.055em]">
              {pt
                ? "Menos ruído. Mais presença."
                : "Less noise. More presence."}
            </h2>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/65">
              {pt
                ? "Um olhar atento à luz, às pessoas e aos lugares — para criar imagens honestas, cuidadas e duradouras."
                : "An attentive eye for light, people and place — creating images that feel considered, honest and lasting."}
            </p>
            <Link href={`/${locale}/about`} className="editorial-link mt-9 border-white/60">
              {pt ? "Sobre Tiago" : "About Tiago"} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="contact-cta container grid gap-8 py-20 md:grid-cols-[1fr_auto] md:items-end md:py-28">
        <div>
          <p className="eyebrow mb-5 text-[#77736b]">
            {pt ? "03 — Vamos criar" : "03 — Let’s create"}
          </p>
          <h2 className="serif max-w-4xl text-[clamp(3.2rem,7vw,7.5rem)] leading-[0.87] tracking-[-0.06em]">
            {pt ? "Uma boa imagem começa com uma conversa." : "A good image starts with a conversation."}
          </h2>
        </div>
        <Link href={`/${locale}/contact`} className="editorial-link w-fit">
          {pt ? "Fale comigo" : "Get in touch"} <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
