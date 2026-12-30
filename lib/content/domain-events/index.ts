import type { ClubEvent } from "@/lib/events/schema";
import { winterfest2027Program } from "./winterfest-2027";

export const domainEventPrograms = [winterfest2027Program];

if (
  new Set(domainEventPrograms.map((program) => program.eventId)).size !==
  domainEventPrograms.length
) {
  throw new Error("Domain event program eventIds must be unique");
}

export function getDomainEventProgram(eventId: string) {
  return domainEventPrograms.find((program) => program.eventId === eventId);
}

export function getEventDomainProgram(event: ClubEvent) {
  const registration = event.registration;
  if (
    registration.mode !== "internal" ||
    registration.form !== "domain-event"
  ) {
    return undefined;
  }
  return getDomainEventProgram(event.id);
}

export function getEventDomainSession(event: ClubEvent, domainId: string) {
  return getEventDomainProgram(event)?.domains.find(
    (domain) => domain.id === domainId,
  );
}
