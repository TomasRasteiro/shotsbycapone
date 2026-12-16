import Image from "next/image";
import type { Locale } from "@/i18n/config";

type InstagramPhoto = {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
};

const instagramPhotos: InstagramPhoto[] = [
  {
    src: "/instagram/post-01.webp",
    width: 520,
    height: 720,
    alt: {
      pt: "Retrato de uma mulher com vestido vermelho nos bastidores.",
      en: "Portrait of a woman in a red dress backstage.",
    },
  },
  {
    src: "/instagram/post-02.webp",
    width: 575,
    height: 720,
    alt: {
      pt: "Pessoa sentada de costas junto a uma parede de rocha.",
      en: "Person seated with their back to the camera beside a rock wall.",
    },
  },
  {
    src: "/instagram/post-03.webp",
    width: 482,
    height: 720,
    alt: {
      pt: "Retrato de uma pessoa em movimento, com camisa branca e calças de ganga.",
      en: "Portrait of a person in motion, wearing a white shirt and jeans.",
    },
  },
  {
    src: "/instagram/post-04.webp",
    width: 482,
    height: 720,
    alt: {
      pt: "Retrato de mulher com óculos de sol diante de vegetação.",
      en: "Portrait of a woman wearing sunglasses in front of foliage.",
    },
  },
  {
    src: "/instagram/post-05.webp",
    width: 453,
    height: 720,
    alt: {
      pt: "Retrato de mulher em estúdio, vestida de preto.",
      en: "Studio portrait of a woman dressed in black.",
    },
  },
  {
    src: "/instagram/post-06.webp",
    width: 457,
    height: 720,
    alt: {
      pt: "Retrato a preto e branco de um homem em estúdio.",
      en: "Black-and-white studio portrait of a man.",
    },
  },
  {
    src: "/instagram/post-07.webp",
    width: 535,
    height: 720,
    alt: {
      pt: "Cartaz fotográfico com motociclista numa mota preta e a frase IN CONTROL.",
      en: "Photographic poster of a motorcyclist on a black bike with the words IN CONTROL.",
    },
  },
  {
    src: "/instagram/post-08.webp",
    width: 520,
    height: 720,
    alt: {
      pt: "Cartaz monocromático de uma mota MV Agusta 675.",
      en: "Monochrome poster of an MV Agusta 675 motorcycle.",
    },
  },
  {
    src: "/instagram/post-09.webp",
    width: 572,
    height: 720,
    alt: {
      pt: "Cartaz de um Porsche 911 GT3 RS branco com texto editorial.",
      en: "Poster of a white Porsche 911 GT3 RS with editorial text.",
    },
  },
  {
    src: "/instagram/post-10.webp",
    width: 480,
    height: 720,
    alt: {
      pt: "Retrato de um homem com casaco preto e boné azul diante de um mural.",
      en: "Portrait of a man in a black jacket and blue cap in front of a mural.",
    },
  },
  {
    src: "/instagram/post-11.webp",
    width: 482,
    height: 720,
    alt: {
      pt: "Retrato a preto e branco de um homem sorridente.",
      en: "Black-and-white portrait of a smiling man.",
    },
  },
];

const instagramUrl = "https://www.instagram.com/shotsbycapone/";

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      className="instagram-strip__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function InstagramStrip({ locale }: { locale: Locale }) {
  const pt = locale === "pt";
  const accessibleName = pt
    ? "ShotsbyCapone no Instagram"
    : "ShotsbyCapone on Instagram";

  return (
    <section
      className="instagram-strip"
      aria-label={pt ? "Instagram de ShotsbyCapone" : "ShotsbyCapone on Instagram"}
    >
      <a
        href={instagramUrl}
        target="_blank"
        rel="noreferrer"
        className="instagram-strip__link"
        aria-label={accessibleName}
      >
        <span className="instagram-strip__photos">
          {instagramPhotos.map((photo) => (
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt[locale]}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 767px) 22vw, 12vw"
              className="instagram-strip__image"
            />
          ))}
        </span>
        <span className="instagram-strip__overlay" aria-hidden="true">
          <InstagramIcon />
          <span className="instagram-strip__label">Instagram</span>
          <span className="instagram-strip__handle">@SHOTSbyCapone</span>
        </span>
      </a>
    </section>
  );
}
