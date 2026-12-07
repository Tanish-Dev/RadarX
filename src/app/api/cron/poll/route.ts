import { createHash, timingSafeEqual } from "node:crypto";
import { claimPoll, dispatchConfigured, dispatchWorker } from "@/lib/poll";

/**
 * GET /api/cron/poll — for a free external scheduler (e.g. cron-job.org every 10 min) so the worker runs on time
 * even when nobody has the site open. GitHub's own "*\/5" schedule is best-effort and was firing ~every 6 h.
 * Needs `Authorization: Bearer <CRON_SECRET>`; shares the site-wide poll cooldown, so extra calls are harmless.
 */
const GAP_MS = 4 * 60_000;

const digest = (s: string) => createHash("sha256").update(s).digest();

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return Response.json({ error: "CRON_SECRET is not set" }, { status: 503 });
  const auth = req.headers.get("authorization") ?? "";
  const given = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!given || given.length > 512 || !timingSafeEqual(digest(given), digest(secret))) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!dispatchConfigured()) return Response.json({ error: "GH_DISPATCH_TOKEN / GH_REPO are not set" }, { status: 503 });
  if (!(await claimPoll(GAP_MS))) return Response.json({ started: false, reason: "a run started or was requested recently" });
  const status = await dispatchWorker().catch(() => 0);
  return Response.json({ started: status === 204, github: status }, { status: status === 204 ? 200 : 502 });
}

export const dynamic = "force-dynamic";
