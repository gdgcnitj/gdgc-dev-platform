import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "GDGC NITJ alumni. The people who built this.";
export const size = shareImageSize;
export const contentType = shareImageType;

export default function Image() {
  return shareImage({
    label: "Alumni",
    title: "The people who",
    accent: "built this.",
    illustration: "/images/illustrations/alumni-hero.webp",
  });
}
