import { HeroArtwork } from "@/components/home/hero-artwork";
import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "GDGC NITJ. Learn. Build. Belong.";
export const size = shareImageSize;
export const contentType = shareImageType;

export default function Image() {
  return shareImage({
    label: "GDG on Campus · NIT Jalandhar",
    title: "Learn. Build.",
    accent: "Belong.",
    artwork: <HeroArtwork width={500} height={442} />,
  });
}
