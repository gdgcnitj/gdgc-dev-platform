import type { Metadata } from "next";
import { EventDirectory } from "@/components/events/event-directory";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { allEvents } from "@/lib/content/events";
import { eventSummary } from "@/lib/events/helpers";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Events · GDGC NITJ",
  description:
    "Workshops, hackathons, bootcamps, and community events at NIT Jalandhar. Explore what's coming up and revisit past events.",
};

export default function EventsPage() {
  return (
    <HomeMotion>
      <EventDirectory events={allEvents.map(eventSummary)} />
      <HomeFooter />
    </HomeMotion>
  );
}
