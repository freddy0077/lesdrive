"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { events } from "@/content/site";

export function Services() {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState<"start" | "end" | null>("start");
  function move(direction: number) {
    const list = rail.current!;
    const width =
      list.children[1].getBoundingClientRect().left -
      list.children[0].getBoundingClientRect().left;
    list.scrollBy({ left: direction * width });
  }
  return (
    <section id="services" className="wrap block-pad">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="kicker">Our services</p>
          <h2>Transport for every occasion</h2>
        </div>
        <div className="arrows flex gap-3">
          <button
            aria-label="Previous service"
            disabled={edge === "start"}
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next service"
            disabled={edge === "end"}
            onClick={() => move(1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
      <ul
        className="rail"
        ref={rail}
        aria-label="Event types"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          setEdge(
            el.scrollLeft < 2
              ? "start"
              : el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
                ? "end"
                : null,
          );
        }}
      >
        {events.map(([image, name]) => (
          <li key={image}>
            <Image src={"/" + image + ".webp"} alt="" unoptimized fill />
            <h3>{name}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}
