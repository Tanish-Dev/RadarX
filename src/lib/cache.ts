/**
 * Shared read cache for public traffic: one database read per 10 minutes per distinct query instead of one per
 * visitor. Turso bills rows *scanned*, and the dashboard aggregates scan the jobs table, so a 60 s window let
 * steady traffic (crawlers included) burn the free tier's monthly reads. The worker runs every 5–15 min, so a
 * 10 min window rarely hides anything new. Owner actions call revalidateTag("db") so their changes show at once;
 * news reads also carry the "news" tag so a news refresh doesn't throw away the expensive job aggregates.
 * Results must be JSON-serialisable.
 */
import { unstable_cache } from "next/cache";

export function cached<A extends unknown[], R>(name: string, fn: (...args: A) => Promise<R>, revalidate = 600, tags: string[] = ["db"]): (...args: A) => Promise<R> {
  // outside a Next.js request (tests, worker scripts) there is no incremental cache — call straight through
  const wrapped = unstable_cache(fn, ["rx", name], { revalidate, tags });
  return async (...args: A) => {
    try {
      return await wrapped(...args);
    } catch (e) {
      if (e instanceof Error && /incrementalCache|static generation store|Invariant/i.test(e.message)) return fn(...args);
      throw e;
    }
  };
}
