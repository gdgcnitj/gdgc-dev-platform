import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProblemStatementsView } from "@/components/events/problem-statements-view";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { eventPages, getEvent } from "@/lib/content/events";
import { getProblemStatements } from "@/lib/content/problem-statements";
import { eventPath } from "@/lib/events/helpers";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return eventPages
    .filter((event) => getProblemStatements(event.id))
    .map((event) => ({ id: event.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const event = getEvent(id);
  const problemData = event && getProblemStatements(event.id);

  if (!event || !problemData) {
    return {};
  }

  return {
    ...pageMetadata({
      title: `${event.title} problem statements`,
      description: problemData.description,
      path: `${eventPath(event)}/problem-statements`,
    }),
    ...(event.visibility === "unlisted" && {
      robots: { index: false, follow: false },
    }),
  };
}

export default async function ProblemStatementsPage({ params }: Props) {
  const { id } = await params;
  const event = getEvent(id);
  const problemData = event && getProblemStatements(event.id);

  if (!event || !problemData) {
    notFound();
  }

  return (
    <HomeMotion>
      <ProblemStatementsView
        event={{ slug: event.slug, title: event.title, color: event.color }}
        problemData={problemData}
      />
      <HomeFooter />
    </HomeMotion>
  );
}
