import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PointerFollower } from "@/components/PointerFollower";
import { WelcomeSplash } from "@/components/WelcomeSplash";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  return locale === "pt"
    ? {
        title: "ShotsbyCapone | Fotografia",
        description:
          "Portfólio de fotografia freelancer de Tiago Silva em Lisboa, Portugal.",
      }
    : {
        title: "ShotsbyCapone | Photography",
        description:
          "Freelance photography portfolio by Tiago Silva in Lisbon, Portugal.",
      };
}

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale: Locale = locale ?? defaultLocale;

  return (
    <div lang={typedLocale} data-locale={typedLocale}>
      <PointerFollower />
      <Suspense fallback={<div className="welcome-splash" aria-hidden="true" />}>
        <WelcomeSplash locale={typedLocale} />
      </Suspense>
      <Suspense fallback={<div className="h-[76px] border-b border-black/10" />}>
        <Header locale={typedLocale} />
      </Suspense>
      {children}
      <Footer locale={typedLocale} />
    </div>
  );
}
