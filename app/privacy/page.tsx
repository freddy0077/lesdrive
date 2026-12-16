import Link from "next/link";
import { Brand } from "@/components/header";
import { email, whatsapp, site } from "@/lib/settings";
export const metadata = {
  title: "Privacy notice | LESDRIVE",
  ...(site ? { alternates: { canonical: "/privacy" } } : {}),
};
export default function Privacy() {
  return (
    <main className="privacy wrap">
      <Brand />
      <p className="kicker">LESDRIVE · Version 1</p>
      <h1>Privacy notice</h1>
      <h2>What you share</h2>
      <p>
        We collect your name, customer or partner selection, contact details and
        the time you gave permission. Partners also share their role and may
        provide a vehicle type and operating area.
      </p>
      <h2>How we use it</h2>
      <p>
        LESDRIVE uses these details to contact you about the launch or partner
        onboarding. Joining does not create an account, book a trip or guarantee
        a partnership.
      </p>
      <h2>Storage and access</h2>
      <p>
        Our hosting and database providers process submissions on our behalf.
        Access is limited to authorised team members. We keep your signup for
        the relevant launch or onboarding follow-up and remove it when that
        purpose ends or you withdraw permission. We do not sell your details.
      </p>
      <p>
        To limit automated signups, we use a coded version of your network
        address. The limit expires after ten minutes. Expired entries are
        cleared during subsequent submissions.
      </p>
      <h2>Your choices</h2>
      <p>
        To see, correct or remove your information, or to withdraw permission,{" "}
        {email ? (
          <a href={"mailto:" + email}>email {email}</a>
        ) : whatsapp ? (
          <a href={whatsapp}>contact us on WhatsApp</a>
        ) : (
          "reply to any message from LESDRIVE"
        )}{" "}
        using the contact details you provided.
      </p>
      <Link className="textlink" href="/">
        Back to LESDRIVE
      </Link>
    </main>
  );
}
