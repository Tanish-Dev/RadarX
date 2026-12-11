/** Live numbers + the newest roles for the public landing page (cached 10 min like every other public read). */
import "server-only";
import { cached } from "./cache";
import { db } from "./db";
import { FRESH_TS } from "./queries";

const H = 3_600_000;
const EARLY = `level IN ('intern','newgrad','research')`;

export interface LandingRole {
  id: string;
  title: string;
  company: string;
  location: string;
  level: string;
  region: string;
  at: number;
  logo: string | null;
  domain: string | null;
}

export interface LandingData {
  activeRoles: number;
  earlyCareer: number;
  new24: number;
  india: number;
  companies: number;
  lastRunAt: number | null;
  latest: LandingRole[];
  /** busiest boards we watch directly (by open postings) — for the "watching" strip */
  topCompanies: { name: string; domain: string | null }[];
}

async function getLandingDataRaw(): Promise<LandingData> {
  const c = await db();
  const now = Date.now();
  const [counts, companies, lastRun, latest, top] = await Promise.all([
    c.execute({
      sql: `SELECT COUNT(*) AS active,
                   SUM(CASE WHEN ${EARLY} THEN 1 ELSE 0 END) AS early,
                   SUM(CASE WHEN ${EARLY} AND ${FRESH_TS} >= ? THEN 1 ELSE 0 END) AS new24,
                   SUM(CASE WHEN ${EARLY} AND region = 'india' THEN 1 ELSE 0 END) AS india
            FROM jobs WHERE active = 1 AND is_tech = 1`,
      args: [now - 24 * H],
    }),
    c.execute(`SELECT COUNT(*) AS n FROM sources WHERE kind != 'aggregate' AND status IN ('ok','error') AND last_ok IS NOT NULL`),
    c.execute(`SELECT MAX(finished_at) AS t FROM runs`),
    c.execute({
      sql: `SELECT j.id, j.title, j.company, j.location, j.level, j.region, j.logo, j.dedupe_key, ${FRESH_TS} AS at, s.domain
            FROM jobs j LEFT JOIN sources s ON s.key = j.company_key
            WHERE j.active = 1 AND j.is_tech = 1 AND j.${EARLY} AND ${FRESH_TS} >= ?
            ORDER BY at DESC LIMIT 60`,
      args: [now - 48 * H],
    }),
    c.execute(`SELECT name, domain FROM sources WHERE kind != 'aggregate' AND status = 'ok' ORDER BY job_count DESC LIMIT 6`),
  ]);
  const row = counts.rows[0] ?? {};
  // one card per role and at most two per company, so one big employer can't fill the strip
  const seen = new Set<string>();
  const perCo = new Map<string, number>();
  const roles: LandingRole[] = [];
  for (const r of latest.rows) {
    const key = String(r.dedupe_key ?? r.id);
    const co = String(r.company);
    if (seen.has(key) || (perCo.get(co) ?? 0) >= 2) continue;
    seen.add(key);
    perCo.set(co, (perCo.get(co) ?? 0) + 1);
    roles.push({
      id: String(r.id),
      title: String(r.title),
      company: co,
      location: String(r.location ?? ""),
      level: String(r.level ?? ""),
      region: String(r.region ?? ""),
      at: Number(r.at),
      logo: r.logo ? String(r.logo) : null,
      domain: r.domain ? String(r.domain) : null,
    });
    if (roles.length >= 12) break;
  }
  return {
    activeRoles: Number(row.active ?? 0),
    earlyCareer: Number(row.early ?? 0),
    new24: Number(row.new24 ?? 0),
    india: Number(row.india ?? 0),
    companies: Number(companies.rows[0]?.n ?? 0),
    lastRunAt: lastRun.rows[0]?.t == null ? null : Number(lastRun.rows[0].t),
    latest: roles,
    topCompanies: top.rows.map((r) => ({ name: String(r.name), domain: r.domain ? String(r.domain) : null })),
  };
}

export const getLandingData = cached("getLandingData", getLandingDataRaw);
