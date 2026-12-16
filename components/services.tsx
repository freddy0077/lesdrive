"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { journeys } from "@/content/site";

export function SampleRoute() {
  const [index, setIndex] = useState(0);
  const journey = journeys[index];
  const move = (by: number) =>
    setIndex((current) => (current + by + journeys.length) % journeys.length);
  return (
    <figure className="itinerary" aria-label="Sample journeys">
      <figcaption>
        <span>
          Example trip {index + 1} / {journeys.length}
        </span>
        <div>
          <button aria-label="Previous example" onClick={() => move(-1)}>
            <ArrowLeft size={21} />
          </button>
          <button aria-label="Next example" onClick={() => move(1)}>
            <ArrowRight size={21} />
          </button>
        </div>
      </figcaption>
      <div aria-live="polite" aria-atomic="true">
        <h3>{journey.title}</h3>
        <p>
          {journey.group} · {journey.vehicle}
        </p>
        <svg
          key={index}
          viewBox="0 0 460 70"
          aria-hidden="true"
          className="route"
        >
          <path
            d="M20 52C78 51 58 11 114 11H162C218 11 173 52 230 52H268C322 52 292 24 346 24H392Q423 24 440 52"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="6 6"
            fill="none"
          />
          <g stroke="currentColor" strokeWidth="4" fill="var(--paper)">
            <circle cx="20" cy="52" r="8" />
            <circle cx="230" cy="52" r="8" />
          </g>
          <path
            fill="var(--orange)"
            fillRule="evenodd"
            d="M440 56S424 37 424 28a16 16 0 1 1 32 0c0 9-16 28-16 28Zm0-22a6 6 0 1 0 0-12 6 6 0 0 0 0 12"
          />
        </svg>
        <ol>
          {journey.stops.map((stop, i) => (
            <li key={journey.places[i]}>
              <strong>{stop}</strong>
              {journey.places[i]}
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
