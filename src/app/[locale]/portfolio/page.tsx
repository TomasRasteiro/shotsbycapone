import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { getPublishedCategories } from "@/lib/content";

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const pt = locale === "pt";
  const categories = await getPublishedCategories();

  return (
    <main className="public-site">
      <section className="container py-16 md:py-24">
        <header className="grid gap-8 border-b border-black/15 pb-10 md:grid-cols-[0.7fr_1.3fr] md:items-end md:pb-14">
          <div>
            <p className="eyebrow mb-5 text-[#77736b]">
              {pt ? "01 — Portfólio" : "01 — Portfolio"}
            </p>
          </div>
          <h1 className="serif text-[clamp(4.5rem,10vw,10rem)] leading-[0.78] tracking-[-0.065em]">
            {pt ? "Histórias." : "Stories."}
          </h1>
        </header>

        {categories.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 py-10 md:grid-cols-12 md:gap-x-6 md:gap-y-20 md:py-16">
            {categories.map((category, index) => {
              const name = pt ? category.name.pt : category.name.en;
              const description = pt ? category.description?.pt : category.description?.en;
              const layout = index % 3 === 0
                ? "col-span-2 md:col-span-7"
                : index % 3 === 1
                  ? "col-span-1 md:col-span-4 md:col-start-9 md:mt-36"
                  : "col-span-2 md:col-span-6 md:col-start-4";

              return (
                <Link
                  key={category.id}
                  href={`/${locale}/portfolio/${category.slug}`}
                  className={`category-card group scroll-reveal ${layout}`}
                >
                  <div className="category-card__image image-frame relative">
                    {category.coverImageUrl ? (
                      <Image
                        src={category.coverImageUrl}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 58vw"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-end bg-gradient-to-br from-[#d9d2c6] via-[#eee9df] to-[#c3b9aa] p-5 md:p-8">
                        <span className="serif text-3xl md:text-5xl">{name}</span>
                      </div>
                    )}
                    <span className="absolute left-4 top-4 z-10 bg-[#f2efe9]/90 px-3 py-2 text-[10px] tracking-[0.16em]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="category-card__caption flex items-start justify-between gap-5">
                    <div>
                      <h2 className="serif text-3xl leading-none tracking-[-0.04em] md:text-5xl">
                        {name}
                      </h2>
                      {description ? (
                        <p className="mt-3 max-w-lg text-xs leading-6 text-[#77736b]">
                          {description}
                        </p>
                      ) : null}
                    </div>
                    <span className="editorial-link shrink-0 border-0 pb-0">
                      {pt ? "Abrir" : "Open"} <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="portfolio-empty-rule" aria-hidden="true" />
        )}
      </section>
    </main>
  );
}
