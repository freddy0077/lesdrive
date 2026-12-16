// Local PostgREST stand-in for browser tests. All records live in memory.
import { createServer } from "node:http";
import { database, save } from "./database.mjs";
const db = await database();
createServer(async (req, res) => {
  if (req.url === "/health") return res.end("ready");
  const url = new URL(req.url, "http://localhost");
  if (
    req.headers.apikey === "local-test" &&
    url.pathname === "/rest/v1/interest_signups"
  ) {
    const { rows } = await db.query(
      "select id,created_at,audience,name,email,phone,partner_role,vehicle_category,operating_area from interest_signups order by created_at desc,id desc",
    );
    const start = Number(url.searchParams.get("offset"));
    const end = Math.min(start + 2, rows.length);
    res.setHeader(
      "content-range",
      rows.length ? start + "-" + (end - 1) + "/" + rows.length : "*/0",
    );
    return res.end(JSON.stringify(rows.slice(start, end)));
  }
  if (
    req.url !== "/rest/v1/rpc/register_interest" ||
    req.headers.apikey !== "local-test"
  )
    return res.writeHead(403).end();
  try {
    let body = "";
    for await (const part of req) body += part;
    const { entry, visitor } = JSON.parse(body);
    const saved = await save(db, entry, visitor);
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(saved));
  } catch {
    res.writeHead(500).end();
  }
}).listen(3179, "127.0.0.1");
