import { indexable, site } from "@/lib/settings";
export default function robots() {
  return indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: site + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } };
}
