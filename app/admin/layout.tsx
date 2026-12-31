import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

// Every page here checks access itself. A layout does not run again on each navigation.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="club-home admin">{children}</div>;
}
