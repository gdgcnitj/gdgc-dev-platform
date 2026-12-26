import type { ReactNode } from "react";

/** A large heading set directly on a color field, with an optional action beside it. */
export function SectionHeading({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="club-section-head" data-reveal>
      <h2 id={id}>{title}</h2>
      {children}
    </div>
  );
}
