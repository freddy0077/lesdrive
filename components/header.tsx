"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import Image from "next/image";
import { Menu, X, ArrowUpRight } from "lucide-react";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="LESDRIVE home">
      <Image src="/mark.png" width={46} height={48} unoptimized alt="" />
      <Image
        src="/word.png"
        width={136}
        height={25}
        unoptimized
        alt="LESDRIVE"
      />
    </Link>
  );
}

export function Header({ contact }: { contact: boolean }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Brand />
        <button
          className="menu"
          ref={toggle}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          aria-label="Main"
          id="nav"
          className={open ? "shown" : ""}
          onClick={() => setOpen(false)}
        >
          <a href="#how">How it works</a>
          <a href="#partners">For partners</a>
          <a href="#faqs">FAQs</a>
          {contact && <a href="#contact">Contact</a>}
        </nav>
        <a
          href="#waitlist"
          className="header-link"
          aria-haspopup="dialog"
          onClick={() => setOpen(false)}
        >
          Join the waitlist <ArrowUpRight size={17} />
        </a>
      </div>
    </header>
  );
}
