import { notFound } from "next/navigation";
import { eventPages, getEvent } from "@/lib/content/events";
import { eventCover, eventDate } from "@/lib/events/helpers";
import { eventKindLabels } from "@/lib/events/labels";
import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export const alt = "A GDGC NITJ event at NIT Jalandhar";
export const size = shareImageSize;
export const contentType = shareImageType;

export function generateStaticParams() {
  return eventPages.map((event) => ({ id: event.slug }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const event = getEvent((await params).id);
  if (!event) notFound();
  return shareImage({
    label: event.categoryLabel ?? eventKindLabels[event.kind],
    title: event.title,
    details: [eventDate(event), event.location?.name],
    tone: event.color,
    photo: eventCover(event)?.src,
  });
}
