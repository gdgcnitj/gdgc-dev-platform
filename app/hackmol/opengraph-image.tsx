import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "GDGC NITJ HackMOL. Seven editions. One hackathon.";
export const size = shareImageSize;
export const contentType = shareImageType;

export default function Image() {
  return shareImage({
    label: "HackMOL",
    title: "Seven editions.",
    accent: "One hackathon.",
    photo: "/images/hackmol/7/cover.webp",
  });
}
