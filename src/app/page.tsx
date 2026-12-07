import Link from "next/link";
import Image from "next/image";
import { after } from "next/server";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, Bell, Briefcase, Code2, Globe2, KanbanSquare, MapPin, Radar, Sparkles, Zap } from "lucide-react";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CopyCommand } from "@/components/landing/CopyCommand";
import { REPO_URL } from "@/data/site";
import { getLandingData, type LandingRole } from "@/lib/landingQueries";
import { autoPollIfStale } from "@/lib/poll";
import { ago, agoShort } from "@/lib/time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RadarX — internships & new-grad roles the moment they're posted",
  description:
    "A free, open-source radar that watches hundreds of company career sites every few minutes, ranks every role against your skills and pins it on a live map. India + remote first.",
  alternates: { canonical: "/" },
};

/** GitHub's mark (lucide dropped brand icons). */
function Github({ size = 18 }: { size?: number; "aria-hidden"?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const fmt = (n: number) => n.toLocaleString("en-IN");
const LEVEL: Record<string, string> = { intern: "Internship", newgrad: "New grad", research: "Research" };

function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden className="text-ink">
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="8.5" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" />
        <path d="M16 16 L16 2 A14 14 0 0 1 29.3 11.7 Z" fill="currentColor" opacity=".9" />
        <circle cx="22.5" cy="9.5" r="2" fill="var(--green)" />
      </svg>
      <span className="text-[18px] font-medium tracking-[-0.03em]">RadarX</span>
    </span>
  );
}

/** Blip positions on the hero radar (% of the box) — fixed so the layout never jumps. */
const BLIPS: [number, number][] = [
  [70, 22],
  [24, 34],
  [78, 62],
  [34, 74],
  [56, 44],
];

function HeroRadar({ roles }: { roles: LandingRole[] }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px]" aria-hidden>
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full text-ink">
        {[98, 74, 50, 26].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeOpacity={r === 98 ? 0.22 : 0.1} strokeWidth="0.4" />
        ))}
        <line x1="2" y1="100" x2="198" y2="100" stroke="currentColor" strokeOpacity=".07" strokeWidth="0.4" />
        <line x1="100" y1="2" x2="100" y2="198" stroke="currentColor" strokeOpacity=".07" strokeWidth="0.4" />
      </svg>
      <div
        className="rx-sweep absolute inset-[1%] rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 290deg, color-mix(in srgb, var(--green) 8%, transparent) 325deg, color-mix(in srgb, var(--green) 38%, transparent) 360deg)",
          animation: "rx-sweep 6s linear infinite",
        }}
      />
      <span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
      {roles.slice(0, BLIPS.length).map((r, i) => {
        const [x, y] = BLIPS[i];
        return (
          <div key={r.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
            <div className="rx-landing-blip glass flex max-w-[230px] items-center gap-2.5 !rounded-full py-1.5 pl-1.5 pr-3.5" style={{ animationDelay: `${i * 1.2}s` }}>
              <CompanyLogo name={r.company} domain={r.domain} logo={r.logo} size={28} />
              <span className="min-w-0">
                <span className="block truncate text-[12px] leading-tight">{r.company}</span>
                <span className="block truncate text-[11px] leading-tight text-ink-2">{r.title}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Stat({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div className="card flex flex-col gap-2 p-5">
      <span className="text-[13px] text-ink-2">{label}</span>
      <span className="num text-[40px] font-light leading-none tracking-[-0.04em] md:text-[48px]">{value}</span>
      {sub && <span className="text-[12px] text-ink-3">{sub}</span>}
    </div>
  );
}

function RoleCard({ r }: { r: LandingRole }) {
  return (
    <Link href={`/dashboard?job=${encodeURIComponent(r.id)}`} className="card rx-lift flex min-w-0 flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <CompanyLogo name={r.company} domain={r.domain} logo={r.logo} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px]">{r.company}</span>
          <span className="block truncate text-[12px] text-ink-2">{r.location || "Location not given"}</span>
        </span>
        <span className="num shrink-0 rounded-full bg-chip px-2.5 py-1 text-[12px] text-ink-2">{agoShort(r.at)}</span>
      </div>
      <span className="line-clamp-2 min-h-[2.6em] text-[15px] leading-snug">{r.title}</span>
      <span className="flex flex-wrap gap-1.5 text-[12px]">
        <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">{LEVEL[r.level] ?? r.level}</span>
        {r.region === "india" && <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">India</span>}
        {r.region === "remote" && <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">Remote</span>}
      </span>
    </Link>
  );
}

const FEATURES = [
  { icon: Zap, title: "Straight from the source", body: "Company career APIs (Greenhouse, Lever, Ashby, Workday, SmartRecruiters, Eightfold, Oracle, Amazon) plus SimplifyJobs, Unstop and Himalayas — checked every few minutes, not scraped from aggregators days later." },
  { icon: Sparkles, title: "Ranked against your skills", body: "Drop in your resume or pick skills and every role gets a 0–100 match. It's parsed in memory and thrown away; your skills live in a cookie on your device." },
  { icon: MapPin, title: "India and remote first", body: "India-filtered searches on global boards, 100+ Indian companies on the watchlist, Unstop stipends and deadlines, and research programs like ISRO, DRDO and IIT fellowships." },
  { icon: Globe2, title: "A live map of the market", body: "New roles pinned by city, with tech and world news, internet outages, cloud status and natural hazards on the same map." },
  { icon: KanbanSquare, title: "Your own pipeline", body: "Star, hide and drag roles from saved to applied to offer. Saved in your browser, no account needed." },
  { icon: Bell, title: "Alerts when you self-host", body: "Run your own copy and get Telegram or Discord pings with rules for level, region, minimum match and quiet hours." },
];

export default async function Landing() {
  after(autoPollIfStale); // stale data → kick off a worker run (shared cooldown)
  const d = await getLandingData();
  const fresh = d.lastRunAt != null && Date.now() - d.lastRunAt < 3 * 3_600_000;
  const companies = Math.max(d.companies, 100);

  return (
    <div className="relative">
      {/* backdrop: faint dot grid + a soft glow behind the radar */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[980px] overflow-hidden">
        <div className="absolute inset-0 opacity-[0.5] [background-image:radial-gradient(color-mix(in_srgb,var(--text)_14%,transparent)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_60%_30%,black,transparent_70%)]" />
        <div className="absolute right-[-10%] top-[-10%] size-[900px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--green)_9%,transparent),transparent)]" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
        {/* ── nav ── */}
        <header className="flex items-center justify-between gap-3 pt-5">
          <Link href="/" aria-label="RadarX home">
            <Brand />
          </Link>
          <nav aria-label="Sections" className="hidden items-center gap-1 text-[15px] text-ink-2 md:flex">
            <a href="#features" className="rounded-full px-4 py-2 hover:text-ink">Features</a>
            <a href="#how" className="rounded-full px-4 py-2 hover:text-ink">How it works</a>
            <a href="#open-source" className="rounded-full px-4 py-2 hover:text-ink">Open source</a>
            <Link href="/about" className="rounded-full px-4 py-2 hover:text-ink">Data sources</Link>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
              <ThemeToggle size={44} />
            </span>
            <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label="RadarX on GitHub" className="hidden size-11 items-center justify-center rounded-full ring-1 ring-line hover:bg-raised sm:flex">
              <Github size={18} aria-hidden />
            </a>
            <Link href="/dashboard" className="flex h-11 items-center gap-2 rounded-full bg-inverse px-5 text-[14px] font-medium text-inverse-ink hover:opacity-90">
              Open dashboard <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </header>

        {/* ── hero ── */}
        <section className="grid grid-cols-1 items-center gap-10 pb-12 pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-20">
          <div className="flex flex-col items-start gap-7">
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-chip px-4 text-[14px]">
              <span className={`size-2 rounded-full ${fresh ? "rx-pulse bg-good" : "bg-warn"}`} />
              {d.lastRunAt ? `Live · last check ${ago(d.lastRunAt)}` : "Live radar"}
            </span>
            <h1 className="text-[44px] font-normal leading-[1.02] tracking-[-0.04em] sm:text-[60px] xl:text-[76px]">
              <span className="text-ink-2">Internships &amp; new-grad roles,</span> the minute they go live.
            </h1>
            <p className="max-w-[560px] text-[17px] font-light leading-relaxed text-ink-2 md:text-[19px]">
              RadarX watches <span className="text-ink">{fmt(companies)}+ company career sites</span> and public job feeds every few minutes, ranks every role against your
              skills and pins it on a live map. Free, open source, no sign-up.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className="flex h-12 items-center gap-2 rounded-full bg-inverse px-6 text-[15px] font-medium text-inverse-ink hover:opacity-90">
                Open the dashboard <ArrowRight size={17} aria-hidden />
              </Link>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-2 rounded-full bg-card px-6 text-[15px] ring-1 ring-line hover:bg-raised">
                <Github size={17} aria-hidden /> Star or clone on GitHub
              </a>
            </div>
            <p className="text-[13px] text-ink-3">Your skills, stars and pipeline stay in your browser. Nothing to sign up for.</p>
          </div>
          <HeroRadar roles={d.latest} />
        </section>

        {/* ── live numbers ── */}
        <section aria-label="Live numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat value={fmt(d.activeRoles)} label="Tech roles open now" sub="across every source" />
          <Stat value={fmt(d.earlyCareer)} label="Internship, new-grad & research" sub={`${fmt(d.india)} in India`} />
          <Stat value={fmt(d.new24)} label="Early-career roles · last 24 h" sub="posted or first seen" />
          <Stat value={`${fmt(companies)}+`} label="Companies watched" sub="direct from their career sites" />
        </section>

        {/* ── just detected ── */}
        {d.latest.length > 0 && (
          <section className="rx-reveal mt-20" aria-labelledby="latest">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="latest" className="text-[30px] leading-tight tracking-[-0.03em] md:text-[38px]">
                  <span className="text-ink-2">Just</span> detected
                </h2>
                <p className="mt-1 text-[15px] font-light text-ink-2">The newest early-career roles, straight from the worker. Click one to open it.</p>
              </div>
              <Link href="/feed?level=intern,newgrad,research" className="flex items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
                See the full feed <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {d.latest.slice(0, 8).map((r) => (
                <RoleCard key={r.id} r={r} />
              ))}
            </div>
          </section>
        )}

        {/* ── product shot ── */}
        <section className="rx-reveal mt-24" aria-labelledby="product">
          <h2 id="product" className="text-[30px] leading-tight tracking-[-0.03em] md:text-[38px]">
            <span className="text-ink-2">One screen for</span> the whole hunt
          </h2>
          <p className="mt-2 max-w-[640px] text-[15px] font-light text-ink-2">
            New roles, your best matches, deadlines closing this week, skills in demand, and the news moving the market, all on one live map.
          </p>
          <Link href="/dashboard" className="group relative mt-6 block overflow-hidden rounded-card border border-line bg-card">
            <Image src="/landing/dashboard.jpg" alt="The RadarX Live Radar dashboard: a satellite map of India with new roles pinned by city, surrounded by widgets" width={1600} height={1000} className="w-full" priority={false} />
            <span className="glass absolute bottom-4 right-4 flex items-center gap-2 !rounded-full px-4 py-2 text-[14px] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Open it live <ArrowRight size={15} aria-hidden />
            </span>
          </Link>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              ["/landing/news.jpg", "News", "Tech and world news, placed on the map and clustered by story", "/news"],
              ["/landing/market.jpg", "Market", "Posting volume, skills in demand and who's hiring", "/market"],
              ["/landing/feed.jpg", "Feed", "Every role, filterable by level, region, domain and company", "/feed"],
            ].map(([src, title, body, href]) => (
              <Link key={src} href={href} className="card rx-lift overflow-hidden">
                <Image src={src} alt={`${title} page`} width={1600} height={1000} className="aspect-[16/9] w-full object-cover object-top" />
                <div className="p-4">
                  <span className="text-[15px]">{title}</span>
                  <p className="mt-1 text-[13px] text-ink-2">{body}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── features ── */}
        <section id="features" className="rx-reveal mt-24 scroll-mt-8" aria-labelledby="features-h">
          <h2 id="features-h" className="text-[30px] leading-tight tracking-[-0.03em] md:text-[38px]">
            <span className="text-ink-2">Built for</span> speed and signal
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card flex flex-col gap-3 p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-chip">
                  <Icon size={18} aria-hidden />
                </span>
                <h3 className="text-[18px]">{title}</h3>
                <p className="text-[14px] font-light leading-relaxed text-ink-2">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── how it works ── */}
        <section id="how" className="rx-reveal mt-24 scroll-mt-8" aria-labelledby="how-h">
          <h2 id="how-h" className="text-[30px] leading-tight tracking-[-0.03em] md:text-[38px]">
            <span className="text-ink-2">How it</span> works
          </h2>
          <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { icon: Radar, n: "01", title: "Poll", body: "A worker on GitHub Actions asks each company's own job board what's open: politely, with ETags, backoff and rate limits." },
              { icon: Briefcase, n: "02", title: "Understand", body: "Every posting is deduplicated across sources, classified (level, region, domain, ~190 skills) and scored against your profile." },
              { icon: Bell, n: "03", title: "Surface", body: "New roles land on the map and in the feed within minutes, and self-hosters get a Telegram ping for the ones that match." },
            ].map(({ icon: Icon, n, title, body }) => (
              <li key={n} className="card flex flex-col gap-3 p-6">
                <span className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-full bg-chip">
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="num text-[13px] text-ink-3">{n}</span>
                </span>
                <h3 className="text-[18px]">{title}</h3>
                <p className="text-[14px] font-light leading-relaxed text-ink-2">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── open source ── */}
        <section id="open-source" className="rx-reveal mt-24 scroll-mt-8" aria-labelledby="oss-h">
          <div className="card grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex h-8 items-center gap-2 rounded-full bg-chip px-3.5 text-[13px] text-ink-2">
                <Code2 size={14} aria-hidden /> Open source · MIT
              </span>
              <h2 id="oss-h" className="text-[30px] leading-tight tracking-[-0.03em] md:text-[38px]">
                <span className="text-ink-2">Use it here, or</span> run your own.
              </h2>
              <p className="text-[15px] font-light leading-relaxed text-ink-2">
                This site is the public, read-only radar. Clone the repo to get the full thing: your resume, your alert rules, Telegram alerts and your own companies.
                It runs entirely on free tiers (Turso, Vercel, GitHub Actions).
              </p>
              <div className="flex flex-wrap gap-3">
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-2 rounded-full bg-inverse px-6 text-[15px] font-medium text-inverse-ink hover:opacity-90">
                  <Github size={17} aria-hidden /> View on GitHub
                </a>
                <a href={`${REPO_URL}#deploy-your-own-free`} target="_blank" rel="noreferrer" className="flex h-12 items-center gap-2 rounded-full bg-card px-6 text-[15px] ring-1 ring-line hover:bg-raised">
                  Deploy guide <ArrowUpRight size={16} aria-hidden />
                </a>
              </div>
            </div>
            <div className="flex flex-col justify-center gap-3">
              <CopyCommand
                label="Copy the setup commands"
                lines={[`git clone ${REPO_URL}.git && cd RadarX`, "npm install", "npm run worker -- --once   # first poll, stored silently", "npm run dev                # → http://localhost:3000"]}
              />
              <p className="text-[13px] text-ink-3">Node 20+. Everything else (Telegram, Turso, stocks) is optional.</p>
            </div>
          </div>
        </section>

        {/* ── closing CTA ── */}
        <section className="rx-reveal mt-24 flex flex-col items-center gap-6 text-center">
          <h2 className="max-w-[760px] text-[34px] leading-[1.05] tracking-[-0.035em] md:text-[52px]">
            <span className="text-ink-2">Stop refreshing career pages.</span> Let the radar do it.
          </h2>
          <Link href="/dashboard" className="flex h-12 items-center gap-2 rounded-full bg-inverse px-7 text-[15px] font-medium text-inverse-ink hover:opacity-90">
            Open the dashboard <ArrowRight size={17} aria-hidden />
          </Link>
        </section>

        <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-[12px] text-ink-3">
          <span>Built by a student, for students. Public APIs and pages only; no LinkedIn or Naukri scraping.</span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/about" className="hover:text-ink">About &amp; data sources</Link>
            <Link href="/about#privacy" className="hover:text-ink">Privacy</Link>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hover:text-ink">GitHub</a>
            <Link href="/login" className="hover:text-ink">Owner sign-in</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
