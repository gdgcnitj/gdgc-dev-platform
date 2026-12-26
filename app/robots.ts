import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Pages that must stay out of search set noindex. Crawlers have to read a page
// to see that, so it is not blocked here, and unlisted addresses are not named.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
