import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Plus,
} from "lucide-react";
import { Brand, Header } from "@/components/header";
import { SampleRoute } from "@/components/services";
import { SocialLinks } from "@/components/social-links";
import { InterestForm } from "@/components/interest-form";
import { events, questions } from "@/content/site";
import { email, whatsapp, site } from "@/lib/settings";

export const metadata = site ? { alternates: { canonical: "/" } } : {};

function Ghana() {
  return (
    <svg aria-hidden="true" width="24" height="16" viewBox="0 0 60 40">
      <path fill="#ce1126" d="M0 0h60v14H0z" />
      <path fill="#fcd116" d="M0 13.33h60v14H0z" />
      <path fill="#006b3f" d="M0 26.67h60V40H0z" />
      <path d="m30 13.33 1.65 5.1H37l-4.33 3.13 1.65 5.11L30 23.52l-4.32 3.15 1.65-5.11L23 18.43h5.35Z" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <Header contact={!!(whatsapp || email)} />
      <main>
        <section className="wrap hero">
          <div className="intro">
            <p className="launch">
              <Ghana />
              Launching soon in Greater Accra
            </p>
            <h1>
              Getting there,
              <br />
              <em>together.</em>
            </h1>
            <p className="lead">
              Organising a wedding or a church trip? We’ll arrange the cars,
              vans and buses to get your group there and back.
            </p>
            <a className="btn" href="#waitlist" aria-haspopup="dialog">
              Join the waitlist <ArrowRight size={21} />
            </a>
          </div>
          <picture className="print">
            <source media="(max-width: 760px)" srcSet="/accra-print-sm.webp" />
            <Image
              src="/accra-print.webp"
              width={1536}
              height={1024}
              unoptimized
              loading="eager"
              fetchPriority="high"
              alt="Illustration of guests walking to a minibus near Accra’s Black Star Gate"
            />
          </picture>
        </section>
        <div className="occasions">
          <ul className="wrap" aria-label="Events we’ll serve">
            {events.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
        <section id="how" className="wrap spread">
          <div>
            <h2>How it works</h2>
            <p className="prose">
              Tell us where everyone needs to be, when and how many people are
              coming. One coordinator will plan the pickups and send you a
              written quote.
            </p>
            <p className="prose">
              Once you confirm with a deposit, we’ll arrange the drivers and
              stay in touch on the day.
            </p>
          </div>
          <SampleRoute />
        </section>
        <section id="partners">
          <div className="wrap spread">
            <Image
              src="/driver-print.webp"
              width={1200}
              height={800}
              unoptimized
              alt="Illustration of a driver at the wheel of a passenger van"
            />
            <div>
              <h2>Drive with us</h2>
              <p className="prose">
                We’re looking for drivers and vehicle owners across Greater
                Accra. Tell us where you work and what you drive. We’ll get in
                touch before bookings open.
              </p>
              <a
                href="#partner-signup"
                aria-haspopup="dialog"
                className="textlink"
              >
                Register your interest <ArrowUpRight size={20} />
              </a>
            </div>
          </div>
        </section>
        <section id="faqs" className="wrap spread">
          <h2>Questions &amp; answers</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="updates">
          <div className="wrap">
            <div>
              <h2>Hear when we launch</h2>
              <p>
                We’ll let you know when LESDRIVE is ready on Android and iOS.
              </p>
            </div>
            <a className="btn" href="#waitlist" aria-haspopup="dialog">
              Join the waitlist <ArrowRight size={21} />
            </a>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <Brand />
          <SocialLinks />
          <div>
            {email && (
              <a href={"mailto:" + email}>
                <Mail size={17} />
                {email}
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp}>
                <MessageCircle size={17} />
                WhatsApp
              </a>
            )}
            <a href="/privacy">Privacy notice</a>
            <small>© {new Date().getFullYear()} LESDRIVE</small>
          </div>
        </div>
      </footer>
      <InterestForm contact={email ? "mailto:" + email : whatsapp} />
    </>
  );
}
