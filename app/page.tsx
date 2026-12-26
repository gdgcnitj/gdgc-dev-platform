import HomeHero from "@/components/home-hero";
import { HomeDepartments } from "@/components/home/departments";
import { HomeFaculty } from "@/components/home/faculty";
import { DepartmentStrip } from "@/components/home/department-strip";
import { HomeEvents } from "@/components/home/events";
import { HomeFooter } from "@/components/home/footer";
import { HomeGallery } from "@/components/home/gallery";
import { HomeFaq } from "@/components/home/faq";
import { HomeMotion } from "@/components/home/home-motion";
import { StructuredData } from "@/components/structured-data";
import { pageMetadata, siteStructuredData } from "@/lib/seo";

export const revalidate = 60;

// The title and description come from the layout.
export const metadata = pageMetadata({ path: "/" });

export default function Home() {
  return (
    <HomeMotion>
      <StructuredData data={siteStructuredData()} />
      <HomeHero />
      <DepartmentStrip />
      <HomeEvents />
      <HomeDepartments />
      <HomeFaculty />
      <HomeGallery />
      <HomeFaq />
      <HomeFooter />
    </HomeMotion>
  );
}
