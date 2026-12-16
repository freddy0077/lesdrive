"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import type { Audience, Signup } from "@/lib/interest";
import styles from "./admin.module.css";

const pageSize = 20;
const format = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});
function matches(row: Signup, query: string) {
  const term = query.toLowerCase().trim();
  if (!term) return true;
  if (
    [
      row.name,
      row.email,
      row.partner_role,
      row.vehicle_category,
      row.operating_area,
    ].some((field) => field?.toLowerCase().includes(term))
  )
    return true;
  const digits = term.replace(/[\s()+-]/g, "");
  return (
    !!digits &&
    (row.phone?.includes(digits) ||
      row.phone?.replace(/^\+233/, "0").includes(digits))
  );
}

export function Dashboard({
  rows,
  expires,
}: {
  rows: Signup[];
  expires: number;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [audience, setAudience] = useState<Audience>("customer");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  useEffect(() => {
    const timer = setTimeout(
      () => window.location.reload(),
      Math.max(0, expires - Date.now()),
    );
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", restore);
    };
  }, [expires]);
  const partners = audience === "partner";
  const partnerCount = rows.filter((r) => r.audience === "partner").length;
  const filtered = rows.filter(
    (r) => r.audience === audience && matches(r, query),
  );
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / pageSize) - 1),
  );
  const start = current * pageSize;
  const columns = partners
    ? ["Name", "Contact", "Role", "Vehicle", "Area", "Registered"]
    : ["Name", "Contact", "Registered"];
  function select(value: Audience) {
    setAudience(value);
    setQuery("");
    setPage(0);
  }
  return (
    <>
      <div className={styles.heading}>
        <h1>Registrations</h1>
        <button
          className={styles.action}
          disabled={refreshing}
          onClick={() => startRefresh(() => router.refresh())}
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />{" "}
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>
      <div className={styles.controls}>
        <div
          className={styles.tabs}
          role="group"
          aria-label="Registration type"
        >
          <button aria-pressed={!partners} onClick={() => select("customer")}>
            Waitlist <span>{rows.length - partnerCount}</span>
          </button>
          <button aria-pressed={partners} onClick={() => select("partner")}>
            Partners <span>{partnerCount}</span>
          </button>
        </div>
        <div className={styles.search}>
          <Search size={18} />
          <input
            aria-label="Search registrations"
            type="search"
            value={query}
            placeholder={
              partners
                ? "Name, contact, role, vehicle or area"
                : "Name, email or phone"
            }
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>
      </div>
      <div className={styles.list}>
        {filtered.length ? (
          <table
            aria-label={
              partners ? "Partner registrations" : "Customer waitlist"
            }
          >
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(start, start + pageSize).map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.name}</th>
                  <td data-label="Contact">
                    {row.email && (
                      <a href={"mailto:" + row.email}>{row.email}</a>
                    )}
                    {row.phone && <a href={"tel:" + row.phone}>{row.phone}</a>}
                  </td>
                  {partners && (
                    <>
                      <td data-label="Role">{row.partner_role}</td>
                      <td data-label="Vehicle">
                        {row.vehicle_category || "—"}
                      </td>
                      <td data-label="Area">{row.operating_area || "—"}</td>
                    </>
                  )}
                  <td data-label="Registered">
                    <time dateTime={row.created_at}>
                      {format.format(new Date(row.created_at))}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.empty} role="status">
            {query ? (
              <>
                <h2>No matches</h2>
                <button className="underline" onClick={() => setQuery("")}>
                  Clear search
                </button>
              </>
            ) : (
              <>
                <h2>
                  {partners
                    ? "No partner registrations yet"
                    : "The waitlist is empty"}
                </h2>
                <p>
                  {partners ? "Drivers and vehicle owners" : "Customers"} will
                  appear here when they sign up.
                </p>
              </>
            )}
          </div>
        )}
      </div>
      <div className={styles.bottom}>
        <span aria-live="polite">
          {filtered.length
            ? `${start + 1}–${Math.min(filtered.length, start + pageSize)} of ${filtered.length}`
            : "0 results"}
        </span>
        {filtered.length > pageSize && (
          <div>
            <button
              disabled={!current}
              aria-label="Previous page"
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              disabled={start + pageSize >= filtered.length}
              aria-label="Next page"
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
        <span>Accra time (GMT)</span>
      </div>
    </>
  );
}
