import type { Metadata } from "next";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/fraunces/standard.css";
import "@fontsource-variable/fraunces/standard-italic.css";
import "./globals.css";
import { indexable, site } from "@/lib/settings";
const title = "LESDRIVE | Event transport in Greater Accra";
const description =
  "Join the waitlist for group transport in Greater Accra. Cars, vans and buses for weddings, school trips, corporate events and more.";
export const metadata: Metadata = {
  title,
  description,
  robots: { index: indexable, follow: indexable },
  ...(site
    ? {
        metadataBase: new URL(site),
        openGraph: {
          title,
          description,
          images: [{ url: "/share.jpg", width: 1200, height: 630 }],
        },
        twitter: { card: "summary_large_image", images: ["/share.jpg"] },
      }
    : {}),
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GH">
      <body>{children}</body>
    </html>
  );
}
