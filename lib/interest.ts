import { parsePhoneNumberFromString } from "libphonenumber-js";
import { roles, vehicles } from "../content/site.ts";

export type Audience = "customer" | "partner";
export type Errors = Record<string, string>;
export type Entry = {
  audience: Audience;
  name: string;
  email: string | null;
  phone: string | null;
  partner_role: string | null;
  vehicle_category: string | null;
  operating_area: string | null;
};

export type Signup = Entry & { id: string; created_at: string };

export function validate(
  body: unknown,
): { errors: Errors; entry?: never } | { entry: Entry; errors?: never } {
  const errors: Errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body))
    return { errors: { form: "Invalid form." } };
  const record = body as Record<string, unknown>;
  const { audience, consent } = record;
  if (audience !== "partner" && audience !== "customer")
    return { errors: { form: "Select an audience." } };
  const partner = audience === "partner";
  const keys = ["audience", "name", "email", "phone", "consent", "website"];
  if (partner) keys.push("partner_role", "vehicle_category", "operating_area");
  if (Object.keys(record).some((key) => !keys.includes(key)) || record.website)
    return { errors: { form: "Please check the form and try again." } };
  function read(key: string, max: number) {
    const value = record[key] ?? "";
    if (typeof value !== "string" || value.length > max) {
      errors[key] = "Use up to " + max + " characters.";
      return "";
    }
    return value.trim();
  }
  const name = read("name", 100),
    email = read("email", 254).toLowerCase(),
    raw = read("phone", 32);
  if (!name) errors.name = "Enter your name.";
  if (!email && !raw) errors.email = "Enter an email address or phone number.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";
  const phone = raw
    ? parsePhoneNumberFromString(raw, { defaultCountry: "GH", extract: false })
    : undefined;
  if (raw && (!phone?.isValid() || phone.ext))
    errors.phone =
      "Enter a valid phone number, including the country code outside Ghana.";
  const role = read("partner_role", 30),
    vehicle = read("vehicle_category", 30),
    area = read("operating_area", 100);
  if (partner && !roles.some((r) => r === role))
    errors.partner_role = "Choose a role.";
  if (vehicle && !vehicles.some((v) => v === vehicle))
    errors.vehicle_category = "Choose a vehicle from the list.";
  if (consent !== true) errors.consent = "Give permission so we can follow up.";
  if (Object.keys(errors).length) return { errors };
  return {
    entry: {
      audience,
      name,
      email: email || null,
      phone: phone?.number ?? null,
      partner_role: role || null,
      vehicle_category: vehicle || null,
      operating_area: area || null,
    },
  };
}
