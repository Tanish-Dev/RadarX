import Link from "next/link";
import Image from "next/image";
import { after } from "next/server";
import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  Code2,
  Globe2,
  KanbanSquare,
  MapPin,
  MousePointer2,
  Radar,
  Sparkles,
  Zap,
} from "lucide-react";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CopyCommand } from "@/components/landing/CopyCommand";
import { HeroDunes } from "@/components/landing/HeroDunes";
import { MobileMenu } from "@/components/landing/MobileMenu";
import { REPO_URL } from "@/data/site";
import { getLandingData, type LandingRole } from "@/lib/landingQueries";
import { autoPollIfStale } from "@/lib/poll";
import { ago, agoShort } from "@/lib/time";

export const dynamic = "force-dynamic";

/** Display serif for the landing only (declared here so other routes never download it). */
const serif = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal"],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const metadata: Metadata = {
  title: "RadarX — internships & new-grad roles the moment they're posted",
  description:
    "A free, open-source radar that watches hundreds of company career sites every few minutes, ranks every role against your skills and pins it on a live map. India + remote first.",
  alternates: { canonical: "/" },
};

/** GitHub's mark (lucide dropped brand icons). */
function Github({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const fmt = (n: number) => n.toLocaleString("en-IN");
const LEVEL: Record<string, string> = {
  intern: "Internship",
  newgrad: "New grad",
  research: "Research",
};
const SERIF =
  "font-[family-name:var(--font-serif)] font-light tracking-[-0.02em]";

function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden>
        <circle
          cx="16"
          cy="16"
          r="14"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".4"
          strokeWidth="1.8"
        />
        <circle
          cx="16"
          cy="16"
          r="8.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".4"
          strokeWidth="1.8"
        />
        <path d="M16 16 L16 2 A14 14 0 0 1 29.3 11.7 Z" fill="currentColor" />
        <circle cx="22.5" cy="9.5" r="2" fill="var(--green)" />
      </svg>
      <span className="text-[17px] font-medium tracking-[-0.03em]">RadarX</span>
    </span>
  );
}

/** Small rounded "eyebrow" label used above each section heading (ref: "Why Opero"). */
function Eyebrow({
  icon: Icon,
  children,
  dark = false,
}: {
  icon?: typeof Radar;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <span
      className={`inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[13px] ${
        dark
          ? "border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-md"
          : "border border-line bg-card text-ink-2"
      }`}
    >
      {Icon && (
        <span
          className={`flex size-5 items-center justify-center rounded-full ${dark ? "bg-white text-black" : "bg-inverse text-inverse-ink"}`}
        >
          <Icon size={11} aria-hidden />
        </span>
      )}
      {children}
    </span>
  );
}

function SectionHead({
  eyebrow,
  icon,
  title,
  sub,
  id,
}: {
  eyebrow: string;
  icon?: typeof Radar;
  title: React.ReactNode;
  sub?: string;
  id: string;
}) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <Eyebrow icon={icon}>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className={`${SERIF} max-w-[820px] text-balance text-[38px] leading-[1.08] md:text-[56px]`}
      >
        {title}
      </h2>
      {sub && (
        <p className="max-w-[600px] text-pretty text-[16px] font-light leading-relaxed text-ink-2">
          {sub}
        </p>
      )}
    </div>
  );
}

function RoleCard({ r }: { r: LandingRole }) {
  return (
    <Link
      href={`/dashboard?job=${encodeURIComponent(r.id)}`}
      className="card rx-lift flex min-w-0 flex-col gap-3 p-4"
    >
      <div className="flex items-center gap-3">
        <CompanyLogo
          name={r.company}
          domain={r.domain}
          logo={r.logo}
          size={36}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px]">{r.company}</span>
          <span className="block truncate text-[12px] text-ink-2">
            {r.location || "Location not given"}
          </span>
        </span>
        <span className="num shrink-0 rounded-full bg-chip px-2.5 py-1 text-[12px] text-ink-2">
          {agoShort(r.at)}
        </span>
      </div>
      <span className="line-clamp-2 min-h-[2.6em] text-[15px] leading-snug">
        {r.title}
      </span>
      <span className="flex flex-wrap gap-1.5 text-[12px]">
        <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">
          {LEVEL[r.level] ?? r.level}
        </span>
        {r.region === "india" && (
          <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">
            India
          </span>
        )}
        {r.region === "remote" && (
          <span className="rounded-full bg-chip px-2.5 py-1 text-ink-2">
            Remote
          </span>
        )}
      </span>
    </Link>
  );
}

/** Left half of the "Why RadarX" panel: a light flow card like the ref's "Onboarding Flow", built from live roles. */
function DetectionFlow({ roles }: { roles: LandingRole[] }) {
  const rows = roles.slice(0, 3);
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full max-w-[420px] rounded-[22px] bg-[#f1f0ee] p-5 text-[#141414] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]"
    >
      <div className="flex items-center justify-between rounded-[14px] bg-white px-4 py-3 shadow-sm">
        <span className="text-[16px] font-medium tracking-[-0.02em]">
          Just detected
        </span>
        <span className="flex -space-x-2">
          {rows.map((r) => (
            <span key={r.id} className="rounded-full ring-2 ring-white">
              <CompanyLogo
                name={r.company}
                domain={r.domain}
                logo={r.logo}
                size={28}
              />
            </span>
          ))}
        </span>
      </div>
      <div className="relative mt-5 pl-10">
        {/* tree connector, like a workflow graph */}
        <span className="absolute bottom-8 left-[15px] top-2 w-px bg-[#c9c6c0]" />
        <span className="absolute left-[7px] top-0 flex size-[18px] items-center justify-center rounded-full bg-[#141414] text-white">
          <Radar size={10} />
        </span>
        <div className="flex flex-col gap-3">
          {rows.length === 0 && <div className="h-14 rounded-xl bg-white" />}
          {rows.map((r, i) => (
            <div
              key={r.id}
              className="relative flex items-center gap-3 rounded-xl bg-white px-3 py-2.5 shadow-sm"
            >
              <span className="absolute -left-[25px] top-1/2 h-px w-[22px] bg-[#c9c6c0]" />
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: ["#7c5cff", "#d98a3a", "#2bb673"][i] }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">
                  {r.title}
                </span>
                <span className="block truncate text-[11px] text-[#6b6b6b]">
                  {r.company} · {agoShort(r.at)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
      {/* floating cursor + bubble (ref: "nice flow!") */}
      <span className="absolute -right-3 top-[46%] flex items-center gap-1.5 md:-right-8">
        <MousePointer2
          size={18}
          className="-rotate-12 fill-[#141414] text-white"
        />
        <span className="rounded-full bg-[#141414] px-3 py-1.5 text-[12px] text-white shadow-lg">
          matches your skills
        </span>
      </span>
    </div>
  );
}

const NAV_LINKS = [
  { href: "#why", label: "Why RadarX" },
  { href: "#latest", label: "Latest" },
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "#open-source", label: "Open source" },
];

const FEATURES = [
  {
    icon: Zap,
    title: "Straight from the source",
    body: "Company career APIs (Greenhouse, Lever, Ashby, Workday, SmartRecruiters, Eightfold, Oracle, Amazon) plus SimplifyJobs, Unstop and Himalayas — checked every few minutes, not scraped from aggregators days later.",
  },
  {
    icon: Sparkles,
    title: "Ranked against your skills",
    body: "Drop in your resume or pick skills and every role gets a 0–100 match. It's parsed in memory and thrown away; your skills live in a cookie on your device.",
  },
  {
    icon: MapPin,
    title: "India and remote first",
    body: "India-filtered searches on global boards, 100+ Indian companies on the watchlist, Unstop stipends and deadlines, and research programs like ISRO, DRDO and IIT fellowships.",
  },
  {
    icon: Globe2,
    title: "A live map of the market",
    body: "New roles pinned by city, with tech and world news, internet outages, cloud status and natural hazards on the same map.",
  },
  {
    icon: KanbanSquare,
    title: "Your own pipeline",
    body: "Star, hide and drag roles from saved to applied to offer. Saved in your browser, no account needed.",
  },
  {
    icon: Bell,
    title: "Alerts when you self-host",
    body: "Run your own copy and get Telegram or Discord pings with rules for level, region, minimum match and quiet hours.",
  },
];

export default async function Landing() {
  after(autoPollIfStale); // stale data → kick off a worker run (shared cooldown)
  const d = await getLandingData();
  const fresh = d.lastRunAt != null && Date.now() - d.lastRunAt < 3 * 3_600_000;
  const companies = Math.max(d.companies, 100);

  return (
    <div className={`${serif.variable} rx-landing relative`}>
      {/* floating pill nav: fixed, so it stays with you down the whole page */}
      <header className="fixed inset-x-3 top-4 z-50 mx-auto grid h-14 max-w-[1080px] grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr] gap-3 rounded-full bg-[#0b0b0c]/85 px-2 text-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.5)] ring-1 ring-white/10 backdrop-blur-xl md:inset-x-6">
        <Link
          href="/"
          aria-label="RadarX home"
          className="justify-self-start pl-3"
        >
          <Brand />
        </Link>
        <nav
          aria-label="Sections"
          className="hidden items-center text-[13px] text-white/75 lg:flex"
        >
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
        {/* below lg the centre nav is hidden: two columns, buttons on the right; lg: three equal-sided columns keep the links centred */}
        <div className="col-start-2 flex items-center justify-end gap-2 lg:col-start-3">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="RadarX on GitHub"
            title="RadarX on GitHub"
            className="hidden size-10 items-center justify-center rounded-full bg-white text-black hover:bg-white/90 sm:flex"
          >
            <Github size={17} />
          </a>
          <Link
            href="/dashboard"
            className="flex h-10 items-center whitespace-nowrap rounded-full bg-white px-5 text-[14px] font-medium text-black hover:bg-white/90"
          >
            Open dashboard
          </Link>
          <MobileMenu links={NAV_LINKS} repoUrl={REPO_URL} />
        </div>
      </header>
      {/* ───────────── hero: flat grey studio, device rising out of black dunes ───────────── */}
      <section
        aria-labelledby="hero-h"
        className="relative overflow-clip bg-[#9a9a9a] text-white"
      >
        {/* soft studio light from above */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_18%,#b0b0b0,transparent_70%)]"
        />

        <div className="relative mx-auto max-w-[1280px] px-3 pt-4 md:px-6">
          {/* room for the fixed nav */}
          <div aria-hidden className="h-14" />

          {/* headline: fills the first screen and stays pinned while the device scrolls up over it */}
          <div className="rx-hero-copy sticky top-0 z-0 flex min-h-[calc(86svh-72px)] flex-col items-center justify-center pb-4 pt-12 text-center">
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-white/85">
              <span
                className={`size-1.5 rounded-full ${fresh ? "rx-pulse bg-[#34c759]" : "bg-[#ff9f43]"}`}
                aria-hidden
              />
              {d.lastRunAt
                ? `Live job radar · last check ${ago(d.lastRunAt)}`
                : "Live job radar for students"}
            </p>
            <h1
              id="hero-h"
              className="mt-5 max-w-[880px] text-balance text-[44px] font-normal leading-[1.02] tracking-[-0.04em] sm:text-[64px] lg:text-[80px]"
            >
              Less refreshing. More offers in motion.
            </h1>
            <p className="mt-5 max-w-[520px] text-pretty text-[15px] text-white/85 md:text-[16px]">
              A live radar for internships and new-grad roles across{" "}
              {fmt(companies)}+ company career sites, ranked against your
              skills.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="flex h-12 items-center gap-2 rounded-full bg-[#0b0b0c] px-6 text-[15px] text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/0.6)] hover:bg-black"
              >
                Open the dashboard <ArrowRight size={16} aria-hidden />
              </Link>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] text-black shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)] hover:bg-white/90"
              >
                <Github size={16} /> GitHub
              </a>
            </div>
          </div>

          {/* the device: a slim dark bezel with a camera dot */}
          <div className="rx-rise relative z-10 mx-auto max-w-[1000px]">
            <Link
              href="/dashboard"
              className="relative block rounded-[22px] border border-[#2c2c2c] bg-[#0d0d0d] p-2 shadow-[0_50px_100px_-30px_rgb(0_0_0/0.65)] md:p-3"
            >
              <span
                aria-hidden
                className="absolute left-1/2 top-[5px] size-1 -translate-x-1/2 rounded-full bg-[#3a3a3a] md:top-[6px]"
              />
              <Image
                src="/landing/dashboard.jpg"
                alt="The RadarX Live Radar dashboard: a satellite map of India with new roles pinned by city, surrounded by widgets"
                width={1600}
                height={1000}
                priority
                className="w-full rounded-[14px]"
              />
            </Link>
          </div>
        </div>

        {/* low dunes over the bottom of the device: a sliver on the left, about a third on the right */}
        <div className="pointer-events-none relative z-20 -mt-[18vw] h-[32vw] max-h-[560px] min-h-[200px] lg:-mt-[260px]">
          <HeroDunes className="absolute inset-0 size-full" />
        </div>

        {/* "watching" strip on the dark floor */}
        <div className="relative z-30 bg-[#0b0b0c]">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 pb-14 pt-4 md:flex-row md:items-center md:justify-between md:px-6">
            <p className="text-[11px] uppercase leading-relaxed tracking-[0.2em] text-white/55">
              Watching career sites
              <br className="hidden md:block" /> across {fmt(companies)}+
              companies
            </p>
            <ul
              className="flex flex-wrap items-center gap-x-9 gap-y-4"
              aria-label="Some of the busiest boards RadarX watches"
            >
              {d.topCompanies.map((c) => (
                <li
                  key={c.name}
                  className="flex items-center gap-2 text-[19px] font-medium tracking-[-0.03em] text-white/80"
                >
                  <CompanyLogo
                    name={c.name}
                    domain={c.domain}
                    size={22}
                    plain
                  />
                  {c.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-[1280px] px-4 md:px-6">
        {/* ───────────── why ───────────── */}
        <section
          id="why"
          className="rx-reveal pt-24 md:pt-32"
          aria-labelledby="why-h"
        >
          <SectionHead
            id="why-h"
            eyebrow="Why RadarX"
            icon={Radar}
            title={
              <>
                As hiring speeds up,
                <br /> most job boards
                <br /> fall behind
              </>
            }
          />
          <div className="relative mt-14 grid grid-cols-1 items-center gap-12 overflow-hidden rounded-[28px] border border-line bg-card p-6 md:p-12 lg:grid-cols-2 lg:gap-16 lg:p-16">
            {/* faint radar rings in the corner, echoing the ref's watermark */}
            <svg
              aria-hidden
              viewBox="0 0 200 200"
              className="pointer-events-none absolute -bottom-24 -right-24 size-[420px] text-ink opacity-[0.035]"
            >
              {[96, 70, 44].map((r) => (
                <circle
                  key={r}
                  cx="100"
                  cy="100"
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                />
              ))}
            </svg>
            <DetectionFlow roles={d.latest} />
            <div className="relative flex flex-col items-start gap-5">
              <span className="flex size-12 items-center justify-center rounded-[12px] bg-inverse text-inverse-ink">
                <Radar size={22} aria-hidden />
              </span>
              <h3
                className={`${SERIF} text-[34px] leading-tight md:text-[40px]`}
              >
                Why RadarX
              </h3>
              <p className="max-w-[460px] text-[16px] font-light leading-relaxed text-ink-2">
                Aggregators repost roles days late, and the best internships
                fill in hours. <span className="text-ink">RadarX</span> asks
                each company&apos;s own job board what&apos;s open, every few
                minutes, so you see a role while it&apos;s still new. Built for
                students who&apos;d rather apply than refresh.
              </p>
              <a
                href="#how"
                className="mt-1 flex h-11 items-center gap-2 rounded-full bg-inverse px-5 text-[14px] font-medium text-inverse-ink hover:opacity-90"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* live numbers under the panel */}
          <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [
                fmt(d.activeRoles),
                "Tech roles open now",
                "across every source",
              ],
              [
                fmt(d.earlyCareer),
                "Internship, new-grad & research",
                `${fmt(d.india)} in India`,
              ],
              [
                fmt(d.new24),
                "Early-career roles · last 24 h",
                "posted or first seen",
              ],
              [
                `${fmt(companies)}+`,
                "Companies watched",
                "direct from their career sites",
              ],
            ].map(([value, label, sub]) => (
              <div key={label} className="card flex flex-col-reverse gap-2 p-5">
                <dt className="text-[13px] text-ink-2">
                  {label}
                  <span className="mt-1 block text-[12px] text-ink-3">
                    {sub}
                  </span>
                </dt>
                <dd
                  className={`${SERIF} num text-[44px] leading-none md:text-[52px]`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ───────────── just detected ───────────── */}
        {d.latest.length > 0 && (
          <section
            className="rx-reveal mt-28 md:mt-36"
            aria-labelledby="latest"
          >
            <SectionHead
              id="latest"
              eyebrow="Straight from the worker"
              icon={Zap}
              title="Just detected"
              sub="The newest early-career roles across every source. Click one to open it."
            />
            <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {d.latest.slice(0, 8).map((r) => (
                <RoleCard key={r.id} r={r} />
              ))}
            </div>
            <div className="mt-6 flex justify-center">
              <Link
                href="/feed?level=intern,newgrad,research"
                className="flex h-11 items-center gap-1.5 rounded-full border border-line bg-card px-5 text-[14px] hover:bg-raised"
              >
                See the full feed <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
          </section>
        )}

        {/* ───────────── more screens ───────────── */}
        <section className="rx-reveal mt-28 md:mt-36" aria-labelledby="product">
          <SectionHead
            id="product"
            eyebrow="One screen for the whole hunt"
            icon={Globe2}
            title="Roles, news and the market on one live map"
            sub="New roles, your best matches, deadlines closing this week, skills in demand, and the news moving the market."
          />
          <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              [
                "/landing/news.jpg",
                "News",
                "Tech and world news, placed on the map and clustered by story",
                "/news",
              ],
              [
                "/landing/market.jpg",
                "Market",
                "Posting volume, skills in demand and who's hiring",
                "/market",
              ],
              [
                "/landing/feed.jpg",
                "Feed",
                "Every role, filterable by level, region, domain and company",
                "/feed",
              ],
            ].map(([src, title, body, href]) => (
              <Link
                key={src}
                href={href}
                className="card rx-lift overflow-hidden !rounded-[22px]"
              >
                <Image
                  src={src}
                  alt={`${title} page`}
                  width={1600}
                  height={1000}
                  className="aspect-[16/10] w-full object-cover object-top"
                />
                <div className="flex items-start justify-between gap-3 p-5">
                  <span>
                    <span
                      className={`${SERIF} block text-[24px] leading-tight`}
                    >
                      {title}
                    </span>
                    <span className="mt-1 block text-[13px] text-ink-2">
                      {body}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="mt-1 shrink-0 text-ink-3"
                    aria-hidden
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ───────────── features ───────────── */}
        <section
          id="features"
          className="rx-reveal mt-28 md:mt-36"
          aria-labelledby="features-h"
        >
          <SectionHead
            id="features-h"
            eyebrow="Features"
            icon={Sparkles}
            title="Built for speed and signal"
          />
          <div className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="card flex flex-col gap-3 !rounded-[22px] p-7"
              >
                <span className="flex size-11 items-center justify-center rounded-[12px] bg-inverse text-inverse-ink">
                  <Icon size={19} aria-hidden />
                </span>
                <h3 className={`${SERIF} mt-2 text-[24px] leading-tight`}>
                  {title}
                </h3>
                <p className="text-[14px] font-light leading-relaxed text-ink-2">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────── how it works ───────────── */}
        <section
          id="how"
          className="rx-reveal mt-28 md:mt-36"
          aria-labelledby="how-h"
        >
          <SectionHead
            id="how-h"
            eyebrow="How it works"
            icon={Briefcase}
            title="From a company's job board to your screen in minutes"
          />
          <ol className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              {
                icon: Radar,
                n: "01",
                title: "Poll",
                body: "A worker on GitHub Actions asks each company's own job board what's open: politely, with ETags, backoff and rate limits.",
              },
              {
                icon: Briefcase,
                n: "02",
                title: "Understand",
                body: "Every posting is deduplicated across sources, classified (level, region, domain, ~190 skills) and scored against your profile.",
              },
              {
                icon: Bell,
                n: "03",
                title: "Surface",
                body: "New roles land on the map and in the feed within minutes, and self-hosters get a Telegram ping for the ones that match.",
              },
            ].map(({ icon: Icon, n, title, body }) => (
              <li
                key={n}
                className="card flex flex-col gap-3 !rounded-[22px] p-7"
              >
                <span className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-[12px] bg-chip">
                    <Icon size={19} aria-hidden />
                  </span>
                  <span className={`${SERIF} num text-[32px] text-ink-3`}>
                    {n}
                  </span>
                </span>
                <h3 className={`${SERIF} mt-2 text-[24px] leading-tight`}>
                  {title}
                </h3>
                <p className="text-[14px] font-light leading-relaxed text-ink-2">
                  {body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────────── open source ───────────── */}
        <section
          id="open-source"
          className="rx-reveal mt-28 md:mt-36"
          aria-labelledby="oss-h"
        >
          <div className="grid grid-cols-1 gap-10 rounded-[28px] border border-line bg-card p-6 md:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:p-16">
            <div className="flex flex-col items-start gap-5">
              <Eyebrow icon={Code2}>Open source · MIT</Eyebrow>
              <h2
                id="oss-h"
                className={`${SERIF} text-[38px] leading-[1.08] md:text-[48px]`}
              >
                Use it here, or run your own.
              </h2>
              <p className="text-[15px] font-light leading-relaxed text-ink-2">
                This site is the public, read-only radar. Clone the repo to get
                the full thing: your resume, your alert rules, Telegram alerts
                and your own companies. It runs entirely on free tiers (Turso,
                Vercel, GitHub Actions).
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-12 items-center gap-2 rounded-full bg-inverse px-6 text-[15px] font-medium text-inverse-ink hover:opacity-90"
                >
                  <Github size={17} /> View on GitHub
                </a>
                <a
                  href={`${REPO_URL}#deploy-your-own-free`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-12 items-center gap-2 rounded-full bg-canvas px-6 text-[15px] ring-1 ring-line hover:bg-raised"
                >
                  Deploy guide <ArrowUpRight size={16} aria-hidden />
                </a>
              </div>
            </div>
            <div className="flex flex-col justify-center gap-3">
              <CopyCommand
                label="Copy the setup commands"
                lines={[
                  `git clone ${REPO_URL}.git && cd RadarX`,
                  "npm install",
                  "npm run worker -- --once   # first poll, stored silently",
                  "npm run dev                # → http://localhost:3000",
                ]}
              />
              <p className="text-[13px] text-ink-3">
                Node 20+. Everything else (Telegram, Turso, stocks) is optional.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* ───────────── closing CTA: the dunes again, under the headline ───────────── */}
      <section className="rx-reveal relative mt-28 overflow-clip bg-[#0b0b0c] text-white md:mt-36">
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[85%] [mask-image:linear-gradient(to_bottom,transparent,black_30%)]"
        >
          <HeroDunes className="absolute inset-0 size-full" />
        </div>
        <div className="relative mx-auto flex max-w-[1280px] flex-col items-center gap-7 px-4 py-28 text-center md:py-36">
          <h2
            className={`${SERIF} max-w-[820px] text-balance text-[40px] leading-[1.05] md:text-[64px]`}
          >
            Stop refreshing career pages. Let the radar do it.
          </h2>
          <Link
            href="/dashboard"
            className="flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[15px] font-medium text-black hover:bg-white/90"
          >
            Open the dashboard <ArrowRight size={17} aria-hidden />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-[12px] text-ink-3 md:px-6">
        <span className="flex items-center gap-4">
          <Brand className="text-ink" />
          <span className="hidden sm:inline">
            Built by a student, for students. Public APIs and pages only; no
            LinkedIn or Naukri scraping.
          </span>
        </span>
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          <Link href="/about" className="hover:text-ink">
            About &amp; data sources
          </Link>
          <Link href="/about#privacy" className="hover:text-ink">
            Privacy
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-ink"
          >
            GitHub
          </a>
          <Link href="/login" className="hover:text-ink">
            Owner sign-in
          </Link>
          <ThemeToggle size={40} />
        </nav>
      </footer>
    </div>
  );
}
