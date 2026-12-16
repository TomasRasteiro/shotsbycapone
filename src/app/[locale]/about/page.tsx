import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { isLocale } from "@/i18n/config";

const portrait =
  "https://instagram.flis6-2.fna.fbcdn.net/v/t51.82787-19/785281311_18480364873111579_2004826162096302209_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=110&_nc_map=urlgen_bucketless&ig_cache_key=GB9xzi4b2JQ-y6dBAIHoKLzFktIbbmNDAQAB1501500j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy43MzguQzMifQ%3D%3D&_nc_ohc=or_NleTw2xAQ7kNvwEry78y&_nc_oc=Adq2khiMpoapLZoH9gdqp1UTkYvhiR0iNa6No3i5SVu-3Iznh-fT7qNN2HG08rZIhzY&_nc_zt=24&_nc_ht=instagram.flis6-2.fna&_nc_gid=Fb63uD-8-z3GLezwAETT7A&_nc_ss=7b3a8&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQWnU1_xn74pgEqrt--1s-BQspF8t80vuX68MmO1YEGQvQ&oe=6B279C11";

export default async function AboutPage({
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
          <p className="eyebrow text-[#77736b]">{pt ? "04 — Sobre" : "04 — About"}</p>
          <h1 className="serif text-[clamp(4.5rem,10vw,10rem)] leading-[0.78] tracking-[-0.065em]">
            Tiago Silva
          </h1>
        </header>

        <div className="grid gap-12 py-12 md:grid-cols-12 md:gap-8 md:py-20">
          <figure className="scroll-reveal md:col-span-5">
            <div className="image-frame relative aspect-[0.88] max-w-[560px]">
              <Image
                src={portrait}
                alt={pt ? "Retrato de Tiago Silva" : "Portrait of Tiago Silva"}
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <figcaption className="eyebrow mt-4 text-[#77736b]">
              {pt ? "Lisboa, Portugal" : "Lisbon, Portugal"}
            </figcaption>
          </figure>

          <div className="scroll-reveal md:col-span-6 md:col-start-7 md:pt-12">
            <p className="eyebrow mb-7 text-[#77736b]">
              {pt ? "Fotógrafo freelancer" : "Freelance photographer"}
            </p>
            <p className="serif text-[clamp(2.5rem,4.5vw,5rem)] leading-[0.98] tracking-[-0.05em]">
              {pt ? "Um olhar atento à luz e à presença." : "An attentive eye for light and presence."}
            </p>
            <p className="mt-8 max-w-xl text-sm leading-7 text-[#77736b]">
              {pt
                ? "Fotógrafo freelancer baseado em Lisboa, Portugal, disponível para projetos locais e internacionais. O trabalho orienta-se pela luz natural, composição cuidada e vontade de criar imagens honestas e duradouras."
                : "Freelance photographer based in Lisbon, Portugal, available for local and international projects. The work is guided by natural light, considered composition and the intention to create honest, lasting images."}
            </p>
            <Link href={`/${locale}/contact`} className="editorial-link mt-9">
              {pt ? "Conversar sobre um projeto" : "Talk about a project"} <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="story-panel">
        <div className="container grid gap-8 py-16 md:grid-cols-[1fr_2fr] md:py-24">
          <p className="eyebrow text-white/55">{pt ? "Disponibilidade" : "Availability"}</p>
          <p className="serif max-w-4xl text-4xl leading-[1.03] tracking-[-0.045em] md:text-6xl">
            {pt
              ? "Projetos em Lisboa e colaborações internacionais."
              : "Projects in Lisbon and international collaborations."}
          </p>
        </div>
      </section>
    </main>
  );
}
