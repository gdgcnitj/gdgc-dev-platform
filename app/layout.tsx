import "./globals.css";
import "./home.css";
import type { Metadata } from "next";
import localFont from "next/font/local";

import Navbar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { siteOpenGraph } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

const googleSans = localFont({
  src: "./fonts/google-sans/GoogleSans-Latin.woff2",
  variable: "--font-google-sans",
  weight: "400 700",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GDGC NITJ · Google Developer Groups, NIT Jalandhar",
    template: "%s · GDGC NITJ",
  },
  description:
    "The student developer community at NIT Jalandhar. See our hackathons and workshops, meet the leads of all eight domains, and find out how to join.",
  openGraph: siteOpenGraph,
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${googleSans.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          forcedTheme="light"
          disableTransitionOnChange
        >
          <a href="#main-content" className="club-skip-link">
            Skip to content
          </a>
          <header className="club-site-header">
            <Navbar />
          </header>
          <main id="main-content">{children}</main>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
