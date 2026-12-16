import Image from "next/image";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  MapPin,
  MessagesSquare,
  Route,
  ClipboardCheck,
  BusFront,
  Car,
  CarFront,
  Van,
  Bus,
  MessageCircle,
  Mail,
} from "lucide-react";
import { Brand, Header } from "@/components/header";
import { Services } from "@/components/services";
import { InterestForm } from "@/components/interest-form";
import { steps, vehicles } from "@/content/site";
import { email, whatsapp, site } from "@/lib/settings";

export const metadata = site ? { alternates: { canonical: "/" } } : {};
const icons = [Route, MessagesSquare, ClipboardCheck, BusFront];
const fleet = [Car, CarFront, Van, BusFront, Bus];
export default function Home() {
  return (
    <>
      <Header contact={!!(email || whatsapp)} />
      <main>
        <section className="hero">
          <picture className="contents">
            <source media="(max-width: 740px)" srcSet="/accra-mobile.webp" />
            <Image
              src="/accra.webp"
              fill
              unoptimized
              loading="eager"
              fetchPriority="high"
              alt="A white passenger van on a palm-lined drive in Accra"
            />
          </picture>
          <div className="wrap relative">
            <div className="badge">
              <MapPin size={17} strokeWidth={2.5} /> Coming soon to Greater
              Accra
            </div>
            <h1>
              Every event.
              <br />
              Every guest.
              <br />
              <span>One smooth journey.</span>
            </h1>
            <p>
              From weddings to corporate events, LESDRIVE will help you arrange
              reliable group transport across Greater Accra.
            </p>
            <div className="actions flex gap-4">
              <a href="#waitlist" className="btn">
                Join the waitlist <ArrowRight size={20} />
              </a>
              <a href="#services" className="btn outline-btn">
                Explore services <ArrowDown size={18} />
              </a>
            </div>
          </div>
        </section>
        <Services />
        <section className="tint">
          <div className="wrap block-pad" id="about">
            <div className="split">
              <div>
                <p className="kicker">About LESDRIVE</p>
                <h2>One team for your whole trip</h2>
              </div>
              <p className="copy">
                Getting a group across Accra can mean juggling drivers, pickup
                times and prices. With LESDRIVE, you’ll have one coordinator to
                arrange your vehicles and keep everyone on schedule.
              </p>
            </div>
            <h3 className="mt-10 mb-5">Planned vehicle options</h3>
            <ul className="fleet">
              {vehicles.map((v, i) => {
                const Icon = fleet[i];
                return (
                  <li key={v}>
                    <Icon size={34} strokeWidth={1.6} />
                    {v}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        <section id="how" className="wrap block-pad">
          <p className="kicker">How it will work</p>
          <h2>From planning to pickup</h2>
          <ol className="steps">
            {steps.map(([title, body], i) => {
              const Icon = icons[i];
              return (
                <li key={title}>
                  <div className="flex items-center gap-4">
                    <Icon size={30} />
                    <span>0{i + 1}</span>
                  </div>
                  <h3>{title}</h3>
                  <p className="copy">{body}</p>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="wrap" id="partners">
          <div className="partner split">
            <Image
              src="/partner.webp"
              alt="Driver beside a passenger van"
              width={1000}
              height={667}
              unoptimized
            />
            <div>
              <p className="kicker">Become a partner</p>
              <h2>Own a vehicle or drive professionally?</h2>
              <p className="copy">
                We’re building a network of drivers and vehicle owners across
                Greater Accra. Tell us about yourself to hear about onboarding
                before launch.
              </p>
              <a className="btn" href="#partner-signup">
                Register your interest <ArrowUpRight size={20} />
              </a>
            </div>
          </div>
        </section>
        <section className="wrap split block-pad signup">
          <div className="app-intro">
            <p className="kicker">The LESDRIVE app</p>
            <h2>Coming to Android and iOS</h2>
            <p className="copy">
              Plan group journeys from your phone. Join the waitlist to hear
              when the app is ready.
            </p>
            <a href="#waitlist" className="textlink">
              Get launch updates <ArrowRight size={18} />
            </a>
            <div className="phone" aria-hidden="true">
              <BrandArtwork />
            </div>
          </div>
          <InterestForm contact={email || whatsapp} />
        </section>
      </main>
      <footer id="contact">
        <div className="wrap flex items-center justify-between flex-wrap gap-5">
          <Brand />
          <div className="flex gap-6 flex-wrap">
            {email && (
              <a href={"mailto:" + email}>
                <Mail size={18} />
                {email}
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp}>
                <MessageCircle size={18} />
                WhatsApp
              </a>
            )}
            <a href="/privacy">Privacy notice</a>
          </div>
          <small>© {new Date().getFullYear()} LESDRIVE</small>
        </div>
      </footer>
    </>
  );
}
function BrandArtwork() {
  return (
    <>
      <Image src="/mark.png" width={75} height={78} alt="" unoptimized />
      <Image src="/word.png" width={150} height={27} alt="" unoptimized />
    </>
  );
}
