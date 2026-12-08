import "server-only";
import { safeGlobalLink, type GlobalOpportunity } from "./global";

const endpoint = "/v1/opportunities/global";
const validId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fromFeed(path: string, query?: URLSearchParams) {
  const origin = process.env.POPOK_PUBLIC_OPPORTUNITY_API;
  if (!origin) return null;
  const url = new URL(path, origin);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "127.0.0.1" && process.env.NODE_ENV !== "production")) {
    throw new Error("The public opportunities API must use HTTPS.");
  }
  if (query) url.search = query.toString();
  const response = await fetch(url, {cache:"no-store", redirect:"error", signal:AbortSignal.timeout(4_000)});
  if (response.status === 404 && path !== endpoint) return null;
  if (!response.ok) throw new Error("The public opportunities API is unavailable.");
  return response.json();
}

function isGlobal(value: unknown): value is GlobalOpportunity {
  if (!value || typeof value !== "object") return false;
  const row = value as GlobalOpportunity;
  return validId.test(row.id) && row.scope === "international" && Boolean(safeGlobalLink(row.official_url)) &&
    typeof row.title === "string" && Array.isArray(row.genres) && Array.isArray(row.application_units) &&
    ["eligible","conditional","unknown"].includes(row.korea_eligibility) && !!row.details && typeof row.details === "object";
}

export async function listGlobalOpportunities() {
  const rows:GlobalOpportunity[] = [];
  let after = "";
  const cursors = new Set<string>();
  for (let page = 0; page < 5; page++) {
    const query = new URLSearchParams({limit:"100"});
    if (after) query.set("after",after);
    const result = await fromFeed(endpoint,query);
    if (!result) break;
    if (!Array.isArray(result.items)) throw new Error("Unexpected overseas opportunity feed format.");
    rows.push(...result.items.filter(isGlobal));
    if (typeof result.next_cursor !== "string" || cursors.has(result.next_cursor)) break;
    after = result.next_cursor;
    cursors.add(after);
  }
  return rows;
}

export async function getGlobalOpportunity(id:string) {
  if (!validId.test(id)) return null;
  const row = await fromFeed(endpoint + "/" + id);
  return isGlobal(row) ? row : null;
}
