import { GalleryGrid } from "@/components/home/gallery-grid";
import { SectionHeading } from "@/components/home/section-heading";
import { galleryMoments } from "@/lib/content/home";

export function HomeGallery() {
  return (
    <section
      id="gallery"
      className="club-field club-field-green club-field-slant club-field-slant-reverse"
      aria-labelledby="gallery-title"
    >
      <div className="club-section club-container">
        <SectionHeading id="gallery-title" title="Life at GDGC NITJ." />
        <GalleryGrid moments={galleryMoments} />
      </div>
    </section>
  );
}
