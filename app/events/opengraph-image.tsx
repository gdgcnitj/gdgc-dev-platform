import { allEvents } from "@/lib/content/events";
import { eventCover } from "@/lib/events/helpers";
import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "GDGC NITJ events. A place to get involved.";
export const size = shareImageSize;
export const contentType = shareImageType;

export default function Image() {
  const [latest] = allEvents;
  return shareImage({
    label: "Events",
    title: "A place to",
    accent: "get involved.",
    photo: latest && eventCover(latest)?.src,
  });
}
