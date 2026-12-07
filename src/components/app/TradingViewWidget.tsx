"use client";
/**
 * TradingView's free embeddable widgets — the public way to show stock prices (the Twelve Data free plan behind
 * the owner's stock cards is personal-use only). The embed script turns its own JSON body into an iframe from
 * tradingview-widget.com (allowed in the CSP's frame-src; the script itself runs under 'strict-dynamic' because
 * our own bundle inserts it). Loaded only when scrolled near, re-created when the theme flips. TradingView's
 * terms ask that the attribution link stays.
 */
import { useEffect, useRef, useState } from "react";
import { TV_EXTRA, WATCHLIST, type Stock } from "@/data/stocks";

type Kind = "market-quotes" | "market-overview" | "ticker-tape";

function useTheme(): "dark" | "light" {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setTheme(el.classList.contains("dark") ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return theme;
}

export function TradingViewWidget({ kind, config, height, className }: { kind: Kind; config: Record<string, unknown>; height: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const [near, setNear] = useState(false);
  const json = JSON.stringify({ ...config, colorTheme: theme, isTransparent: true, locale: "en", width: "100%", height });

  useEffect(() => {
    const el = host.current;
    if (!el || near) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    const el = host.current;
    if (!el || !near) return;
    el.replaceChildren();
    const slot = document.createElement("div");
    slot.className = "tradingview-widget-container__widget";
    const s = document.createElement("script");
    s.src = `https://s3.tradingview.com/external-embedding/embed-widget-${kind}.js`;
    s.async = true;
    s.textContent = json; // the embed script reads its config from its own body
    el.append(slot, s);
    return () => el.replaceChildren();
  }, [kind, json, near]);

  return (
    <div className={className}>
      {/* color-scheme matches the iframe's own (light) scheme — otherwise, in dark mode, Chrome paints an opaque white
          backdrop behind the cross-origin frame and isTransparent can't show through */}
      <div ref={host} className="tradingview-widget-container" style={{ minHeight: height, colorScheme: "normal" }} />
      <p className="mt-1 text-right text-[11px] text-ink-3">
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow" className="hover:text-ink-2">
          Charts by TradingView
        </a>
      </p>
    </div>
  );
}

const GROUPS: Stock["group"][] = ["AI & chips", "Big Tech", "India"];
const TV_SYMBOLS = [...WATCHLIST, ...TV_EXTRA].filter((s): s is typeof s & { tv: string } => Boolean(s.tv));

/** Compact quote list for the dashboard hero (visitors). */
export function TradingViewQuotes({ height = 300 }: { height?: number }) {
  return (
    <TradingViewWidget
      kind="market-quotes"
      height={height}
      config={{
        showSymbolLogo: true,
        symbolsGroups: GROUPS.map((g) => ({ name: g, symbols: TV_SYMBOLS.filter((s) => s.group === g).map((s) => ({ name: s.tv, displayName: s.name })) })),
      }}
    />
  );
}

/** Tabbed overview with 1-month charts for the Market page (visitors). */
export function TradingViewOverview({ height = 520 }: { height?: number }) {
  return (
    <TradingViewWidget
      kind="market-overview"
      height={height}
      config={{
        dateRange: "1M",
        showChart: true,
        showSymbolLogo: true,
        showFloatingTooltip: true,
        tabs: GROUPS.map((g) => ({ title: g, symbols: TV_SYMBOLS.filter((s) => s.group === g).map((s) => ({ s: s.tv, d: s.name })) })),
      }}
    />
  );
}
