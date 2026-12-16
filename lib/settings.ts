export const email = process.env.CONTACT_EMAIL;
const number = process.env.WHATSAPP_NUMBER;
export const whatsapp =
  number && /^\d{8,15}$/.test(number)
    ? "https://wa.me/" +
      number +
      "?text=Hello%20LESDRIVE%2C%20I%20have%20a%20question%20about%20the%20launch."
    : undefined;
export const site = process.env.SITE_URL?.replace(/\/$/, "");
export const indexable = Boolean(
  site &&
  process.env.VERCEL_ENV !== "preview" &&
  process.env.NODE_ENV === "production",
);
