import "server-only";

// Both routes must select the same store, including when credentials are missing.
export function remoteStore() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url && !key && !process.env.VERCEL) return null;
  if (!url || !key) throw new Error("Supabase configuration missing");
  return {
    url,
    key,
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
    },
  };
}
