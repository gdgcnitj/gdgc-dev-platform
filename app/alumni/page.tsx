import { AlumniDirectory } from "@/components/alumni/alumni-directory";
import { HomeFooter } from "@/components/home/footer";
import { HomeMotion } from "@/components/home/home-motion";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Alumni",
  description:
    "Meet the past teams of GDG on Campus NIT Jalandhar, from the first DSC batch in 2019 to recent chapter leads.",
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
