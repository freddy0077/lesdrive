import { site } from "@/lib/settings";
export default function sitemap() {
  return site ? [{ url: site + "/" }, { url: site + "/privacy" }] : [];
}
