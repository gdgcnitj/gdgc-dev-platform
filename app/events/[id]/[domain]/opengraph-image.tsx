import { notFound } from "next/navigation";
import { getDepartment } from "@/lib/content/departments";
import { getEventDomainSession } from "@/lib/content/domain-events";
import { getEvent } from "@/lib/content/events";
import { eventCover } from "@/lib/events/helpers";
import { shareImage, shareImageSize, shareImageType } from "@/lib/share/share-image";

export { generateStaticParams } from "./page";

export const alt = "A GDGC NITJ workshop at NIT Jalandhar";
export const size = shareImageSize;
export const contentType = shareImageType;

export default async function Image({
  params,
}: {
  params: Promise<{ id: string; domain: string }>;
}) {
  const { id, domain } = await params;
  const event = getEvent(id);
  const session = event && getEventDomainSession(event, domain);
  if (!event || !session) notFound();
  return shareImage({
    label: event.title,
    title: session.title,
    details: [session.dateLabel, session.venue],
    tone: getDepartment(session.id)?.color,
    photo: eventCover(event)?.src,
  });
}
