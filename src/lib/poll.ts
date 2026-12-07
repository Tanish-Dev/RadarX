/**
 * Starting a worker run from the hosted site (GitHub Actions workflow_dispatch).
 *
 * Why this exists: GitHub runs a "*\/5" schedule on a best-effort basis — on a busy free runner pool the RadarX
 * worker was starting about every 6 hours, not every 5 minutes. workflow_dispatch events aren't throttled that way,
 * so the site starts runs itself: when someone opens it and the data is stale, from an external free cron hitting
 * /api/cron/poll, and from the "Check now" button. Every path shares one cooldown kept in the database.
 */
import "server-only";
import { db } from "./db";

export const AUTO_POLL_STALE_MS = 15 * 60_000;

/** Latest of: the last worker run started, or the last time anyone asked for one. */
export async function lastPollAt(): Promise<number> {
  const c = await db();
  const r = await c.execute(`SELECT (SELECT MAX(started_at) FROM runs) AS run, (SELECT value FROM kv WHERE key = 'poll_requested_at') AS req`);
  return Math.max(Number(r.rows[0]?.run ?? 0), Number(r.rows[0]?.req ?? 0) || 0);
}

/**
 * Claim the next poll slot atomically: succeeds only if nothing ran or was requested within `gapMs`, so two
 * serverless instances (or two visitors) can't both start a run.
 */
export async function claimPoll(gapMs: number, now = Date.now()): Promise<boolean> {
  const c = await db();
  const lastRun = Number((await c.execute(`SELECT MAX(started_at) AS t FROM runs`)).rows[0]?.t ?? 0);
  if (now - lastRun < gapMs) return false;
  const r = await c.execute({
    sql: `INSERT INTO kv (key, value) VALUES ('poll_requested_at', ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE CAST(kv.value AS INTEGER) <= ?`,
    args: [String(now), now - gapMs],
  });
  return r.rowsAffected > 0;
}

export const dispatchConfigured = () => Boolean(process.env.VERCEL && process.env.GH_DISPATCH_TOKEN && process.env.GH_REPO);

/** Ask GitHub to start the worker workflow. Returns the HTTP status (204 = started). */
export async function dispatchWorker(): Promise<number> {
  const token = process.env.GH_DISPATCH_TOKEN, repo = process.env.GH_REPO;
  if (!token || !repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return 0;
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/worker.yml/dispatches`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    body: JSON.stringify({ ref: "main" }),
    signal: AbortSignal.timeout(10_000),
  });
  if (r.status !== 204) console.error("workflow dispatch failed", r.status);
  return r.status;
}

let lastAutoCheck = 0;

/**
 * Called (after the response) whenever a page renders: if the data is older than 15 minutes, start a run.
 * One DB check per server instance per minute at most, so a busy page doesn't turn into a DB load.
 */
export async function autoPollIfStale(): Promise<void> {
  if (!dispatchConfigured()) return;
  const now = Date.now();
  if (now - lastAutoCheck < 60_000) return;
  lastAutoCheck = now;
  try {
    if (now - (await lastPollAt()) < AUTO_POLL_STALE_MS) return;
    if (await claimPoll(AUTO_POLL_STALE_MS, now)) await dispatchWorker();
  } catch (e) {
    console.error("auto poll failed", e instanceof Error ? e.message : e);
  }
}
