import { HackmolArchive } from "@/components/hackmol/hackmol-archive";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "HackMOL",
  description:
    "Every HackMOL edition at NIT Jalandhar: the date, the theme, and the Devfolio cover.",
  path: "/hackmol",
});

export default function HackmolPage() {
  return (
    <HomeMotion>
      <HackmolArchive />
      <HomeFooter />
    </HomeMotion>
  );
}
