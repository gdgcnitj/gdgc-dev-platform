import { EventDirectory } from "@/components/events/event-directory";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { listedEvents } from "@/lib/content/events";
import { eventSummary } from "@/lib/events/helpers";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata = pageMetadata({
  title: "Events and hackathons at NIT Jalandhar",
  description:
    "Workshops, hackathons, bootcamps, and community events at NIT Jalandhar. Explore what's coming up and revisit past events.",
  path: "/events",
});

export default function EventsPage() {
  return (
    <HomeMotion>
      <EventDirectory events={listedEvents.map(eventSummary)} />
      <HomeFooter />
    </HomeMotion>
  );
}
