"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, X } from "lucide-react";
import { roles, vehicles } from "@/content/site";
import type { Audience, Errors } from "@/lib/interest";

function currentAudience(): Audience | null {
  if (location.hash === "#partner-signup") return "partner";
  if (location.hash === "#waitlist") return "customer";
  return null;
}

export function InterestForm({ contact }: { contact?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const submission = useRef<AbortController | null>(null);
  const [mode, setMode] = useState<Audience>("customer");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const partner = mode === "partner";

  useEffect(() => {
    const node = dialog.current!;
    function sync() {
      const audience = currentAudience();
      if (!audience) {
        node.close();
        return;
      }
      setMode(audience);
      if (!node.open) node.showModal();
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function onClose() {
    submission.current?.abort();
    setPending(false);
    if (currentAudience())
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search,
      );
    setErrors({});
    setDone(false);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const address = String(data.get("contact") ?? "").trim();
    data.delete("contact");
    data.set(
      address.includes("@") || /[a-z]/i.test(address) ? "email" : "phone",
      address,
    );
    const controller = new AbortController();
    submission.current = controller;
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
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(15000),
        ]),
      });
      if (controller.signal.aborted) return;
      if (response.status === 429) {
        setErrors({
          form: "Too many attempts. Please try again in 10 minutes.",
        });
        return;
      }
      if (response.status === 400) {
        const { errors } = await response.json();
        if (controller.signal.aborted) return;
        if (errors.email || errors.phone)
          errors.contact = errors.email || errors.phone;
        setErrors(errors);
        requestAnimationFrame(() =>
          form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(),
        );
        return;
      }
      if (!response.ok || !(await response.json()).ok) throw new Error();
      if (controller.signal.aborted) return;
      form.reset();
      setDone(true);
      requestAnimationFrame(() => dialog.current?.querySelector("h2")?.focus());
    } catch {
      if (controller.signal.aborted) return;
      setErrors({
        form: "We couldn’t save your details. Please try again shortly.",
      });
    } finally {
      if (submission.current === controller) {
        submission.current = null;
        setPending(false);
      }
    }
  }
  const attrs = (name: string) => ({
    name,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? name + "-error" : undefined,
  });
  const error = (name: string) =>
    errors[name] && (
      <p className="error" id={name + "-error"}>
        {errors[name]}
      </p>
    );
  return (
    <dialog
      ref={dialog}
      aria-labelledby="form-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <div className="form-panel">
        <button
          type="button"
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2 id="form-title" tabIndex={-1}>
          {done
            ? "Thank you!"
            : partner
              ? "Partner with us"
              : "Join the waitlist"}
        </h2>
        {done ? (
          <p role="status">
            {partner
              ? "We’ve received your details. Our team will contact you about the next steps."
              : "You’re on the list. We’ll contact you when LESDRIVE launches in Greater Accra."}
          </p>
        ) : (
          <>
            <p>
              {partner
                ? "Tell us a little about yourself. We’ll contact you about joining our network in Greater Accra."
                : "Leave your details and we’ll let you know when bookings open in Greater Accra."}
            </p>
            <form method="post" noValidate onSubmit={submit}>
              <fieldset disabled={pending}>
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
                <div>
                  <label>
                    Email or phone number
                    <input
                      {...attrs("contact")}
                      type="text"
                      inputMode="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      maxLength={254}
                    />
                  </label>
                  {error("contact")}
                </div>
                {partner && (
                  <>
                    <div>
                      <label>
                        Role
                        <select
                          {...attrs("partner_role")}
                          required
                          defaultValue=""
                        >
                          <option value="" disabled>
                            Choose a role
                          </option>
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
                            <option value="">Select</option>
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
                <div hidden>
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </div>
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
                      {partner ? "joining as a partner" : "the LESDRIVE launch"}
                      . See the{" "}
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
                      {contact && <a href={contact}>Contact us</a>}
                    </p>
                  )}
                </div>
                <button className="btn" type="submit">
                  {pending
                    ? "Saving…"
                    : partner
                      ? "Register your interest"
                      : "Join the waitlist"}
                  <ArrowRight size={19} />
                </button>
              </fieldset>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
