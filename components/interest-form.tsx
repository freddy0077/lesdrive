"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { vehicles, roles } from "@/content/site";
import type { Audience, Errors } from "@/lib/interest";

export function InterestForm({ contact }: { contact?: string }) {
  const [mode, setMode] = useState<Audience>("customer");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<Audience | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const section = useRef<HTMLDivElement>(null);
  const partner = mode === "partner";
  useEffect(() => {
    function follow() {
      const hash = location.hash;
      if (hash !== "#waitlist" && hash !== "#partner-signup") return;
      setMode(hash === "#waitlist" ? "customer" : "partner");
      setErrors({});
      setDone(null);
      requestAnimationFrame(() =>
        title.current?.focus({ preventScroll: true }),
      );
    }
    function click(e: MouseEvent) {
      const link = e.target instanceof Element && e.target.closest("a");
      if (link && link.hash === location.hash && link.pathname === "/")
        follow();
    }
    follow();
    window.addEventListener("hashchange", follow);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("hashchange", follow);
      document.removeEventListener("click", click);
    };
  }, []);
  function select(next: Audience) {
    if (next === mode) return;
    setMode(next);
    setErrors({});
    window.history.replaceState(
      null,
      "",
      next === "customer" ? "#waitlist" : "#partner-signup",
    );
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setErrors({});
    try {
      const response = await fetch("/api/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(data),
          consent: data.has("consent"),
          audience: mode,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        setErrors({
          form: "Too many attempts. Please try again in 10 minutes.",
        });
        return;
      }
      if (response.status === 400) {
        const { errors } = await response.json();
        setErrors(errors);
        requestAnimationFrame(() =>
          form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
        );
        return;
      }
      if (!response.ok || !(await response.json()).ok) throw new Error();
      form.reset();
      setDone(mode);
      requestAnimationFrame(() => {
        title.current?.focus({ preventScroll: true });
        section.current?.scrollIntoView({ block: "nearest" });
      });
    } catch {
      setErrors({
        form: "We couldn’t save your details. Please try again shortly.",
      });
    } finally {
      setPending(false);
    }
  }
  const attrs = (key: string) => ({
    name: key,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? key + "-error" : undefined,
  });
  const error = (key: string) =>
    errors[key] && (
      <span className="error" id={key + "-error"}>
        {errors[key]}
      </span>
    );
  return (
    <div ref={section} className="form-panel relative">
      <span id="waitlist" />
      <span id="partner-signup" />
      <h2 tabIndex={-1} ref={title} aria-live="polite">
        {done
          ? "Thank you!"
          : partner
            ? "Register as a partner"
            : "Join the waitlist"}
      </h2>
      {done ? (
        <div className="grid gap-6 mt-6" role="status">
          <CircleCheck size={44} color="#006379" />
          <p>
            {done === "partner"
              ? "Thanks for your interest in partnering with LESDRIVE. Our team will contact you about the next steps."
              : "Thanks for joining the LESDRIVE waitlist. We’ll contact you when the service launches in Greater Accra."}
          </p>
          <button className="textlink" onClick={() => setDone(null)}>
            Back to form
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit}>
          <fieldset disabled={pending}>
            <div className="tabs" role="group" aria-label="Signup type">
              <button
                type="button"
                aria-pressed={!partner}
                onClick={() => select("customer")}
              >
                Customer
              </button>
              <button
                type="button"
                aria-pressed={partner}
                onClick={() => select("partner")}
              >
                Partner
              </button>
            </div>
            <div>
              <label>
                Full name
                <input
                  {...attrs("name")}
                  autoComplete="name"
                  required
                  maxLength={100}
                />
              </label>
              {error("name")}
            </div>
            <p className="hint">Enter your email, phone number or both.</p>
            <div className="fields">
              <div>
                <label>
                  Email
                  <input
                    type="email"
                    {...attrs("email")}
                    autoComplete="email"
                    maxLength={254}
                  />
                </label>
                {error("email")}
              </div>
              <div>
                <label>
                  Phone
                  <input
                    type="tel"
                    {...attrs("phone")}
                    autoComplete="tel"
                    maxLength={32}
                  />
                </label>
                {error("phone")}
              </div>
            </div>
            {partner && (
              <>
                <div>
                  <label>
                    Role
                    <select {...attrs("partner_role")} required defaultValue="">
                      <option value="">Choose a role</option>
                      {roles.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                  {error("partner_role")}
                </div>
                <div className="fields">
                  <div>
                    <label>
                      Vehicle (optional)
                      <select {...attrs("vehicle_category")}>
                        <option value="">Choose a vehicle</option>
                        {vehicles.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    {error("vehicle_category")}
                  </div>
                  <div>
                    <label>
                      Area (optional)
                      <input maxLength={100} {...attrs("operating_area")} />
                    </label>
                    {error("operating_area")}
                  </div>
                </div>
              </>
            )}
            <input
              name="website"
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
            <div>
              <label className="consent">
                <input
                  key={mode}
                  type="checkbox"
                  required
                  {...attrs("consent")}
                />
                <span>
                  I agree to be contacted about{" "}
                  {partner ? "partner onboarding" : "the LESDRIVE launch"}. See
                  the{" "}
                  <a href="/privacy" target="_blank" rel="noopener">
                    privacy notice
                  </a>
                  .
                </span>
              </label>
              {error("consent")}
            </div>
            <div role="alert">
              {errors.form && (
                <p className="error">
                  {errors.form}{" "}
                  {contact && (
                    <a href="#contact" className="underline">
                      Contact us
                    </a>
                  )}
                </p>
              )}
            </div>
            <button type="submit" className="btn">
              {pending
                ? "Saving…"
                : partner
                  ? "Register your interest"
                  : "Join the waitlist"}
              <ArrowRight size={19} />
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
