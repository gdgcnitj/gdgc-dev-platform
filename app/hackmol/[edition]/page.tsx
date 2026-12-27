import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HackmolDetail } from "@/components/hackmol/hackmol-detail";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import {
  getHackmolEdition,
  hackmolEditions,
  hackmolPath,
} from "@/lib/content/hackmol";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ edition: string }> };

export function generateStaticParams() {
  return hackmolEditions.map((edition) => ({ edition: edition.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const edition = getHackmolEdition((await params).edition);
  return edition
    ? pageMetadata({
        title: edition.title,
        description: edition.summary,
        path: hackmolPath(edition),
      })
    : {};
}

export default async function HackmolEditionPage({ params }: Props) {
  const edition = getHackmolEdition((await params).edition);
  if (!edition) notFound();
  return (
    <HomeMotion>
      <HackmolDetail edition={edition} />
      <HomeFooter />
    </HomeMotion>
  );
}
