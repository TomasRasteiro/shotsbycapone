import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { getPublishedCategoryBySlug, getPublishedPhotographs } from "@/lib/content";

type CategoryPageProps = {
  params: Promise<{ locale: string; category: string }>;
};

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { locale, category } = await params;

  if (!isLocale(locale)) notFound();

  const pt = locale === "pt";
  const publishedCategory = await getPublishedCategoryBySlug(category);
  if (!publishedCategory) notFound();

  const photographs = await getPublishedPhotographs(publishedCategory.id);
  const images = photographs.map((photograph, index) => ({
    id: photograph.id,
    src: photograph.imageUrl,
    altPt: photograph.title?.pt || photograph.description?.pt || `Fotografia ${index + 1}`,
    altEn: photograph.title?.en || photograph.description?.en || `Photograph ${index + 1}`,
    titlePt: photograph.title?.pt,
    titleEn: photograph.title?.en,
    descriptionPt: photograph.description?.pt,
    descriptionEn: photograph.description?.en,
  }));
  const title = pt ? publishedCategory.name.pt : publishedCategory.name.en;
  const description = pt
    ? publishedCategory.description?.pt
    : publishedCategory.description?.en;

  return (
    <main className="public-site">
      <section className="container py-12 md:py-20">
        <Link href={`/${locale}/portfolio`} className="editorial-link mb-10">
          <span aria-hidden="true">←</span> {pt ? "Todas as séries" : "All series"}
        </Link>

        <header className="grid gap-8 border-b border-black/15 pb-10 md:grid-cols-[1fr_auto] md:items-end md:pb-14">
          <div>
            <p className="eyebrow mb-5 text-[#77736b]">
              {pt ? "Portfólio · Série" : "Portfolio · Series"}
            </p>
            <h1 className="serif text-[clamp(4rem,9vw,9rem)] leading-[0.8] tracking-[-0.065em]">
              {title}
            </h1>
          </div>
          <div className="max-w-sm md:text-right">
            {description ? (
              <p className="text-sm leading-7 text-[#77736b]">{description}</p>
            ) : null}
            <p className="eyebrow mt-4 text-[#77736b]">
              {String(images.length).padStart(2, "0")}{" "}
              {pt
                ? images.length === 1 ? "fotografia" : "fotografias"
                : images.length === 1 ? "photograph" : "photographs"}
            </p>
          </div>
        </header>

        {publishedCategory.coverImageUrl ? (
          <div className="image-frame mt-8 aspect-[1.25] md:mt-12 md:aspect-[2.1]">
            <Image
              src={publishedCategory.coverImageUrl}
              alt={title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 90vw"
              className="object-cover"
            />
          </div>
        ) : null}
      </section>

      <section className="container pb-20 md:pb-32" aria-label={pt ? "Fotografias da série" : "Series photographs"}>
        {images.length ? (
          <GalleryLightbox images={images} locale={locale} />
        ) : (
          <p className="border-t border-black/15 py-10 text-sm text-[#77736b]">
            {pt
              ? "Ainda não há fotografias publicadas nesta série."
              : "There are no photographs published in this series yet."}
          </p>
        )}
      </section>
    </main>
  );
}
