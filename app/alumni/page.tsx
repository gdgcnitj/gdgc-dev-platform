import { AlumniDirectory } from "@/components/alumni/alumni-directory";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Alumni",
  description:
    "Meet the past leads of GDG on Campus NIT Jalandhar: the domains they led as students, and where they are now.",
  path: "/alumni",
});

export default function AlumniPage() {
  return (
    <HomeMotion>
      <AlumniDirectory />
      <HomeFooter />
    </HomeMotion>
  );
}
