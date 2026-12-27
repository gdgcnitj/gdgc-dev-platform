import { notFound } from "next/navigation";
import {
  getHackmolEdition,
  hackmolEditions,
  hackmolListingPhoto,
} from "@/lib/content/hackmol";
import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "A HackMOL edition at NIT Jalandhar";
export const size = shareImageSize;
export const contentType = shareImageType;

export function generateStaticParams() {
  return hackmolEditions.map((edition) => ({ edition: edition.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ edition: string }>;
}) {
  const edition = getHackmolEdition((await params).edition);
  if (!edition) notFound();
  return shareImage({
    label: "HackMOL",
    title: edition.title,
    details: [edition.date ?? String(edition.year), edition.theme],
    tone: edition.color,
    photo: hackmolListingPhoto(edition)?.src,
  });
}
