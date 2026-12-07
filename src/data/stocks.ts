/**
 * Stock watchlist — companies whose hiring matters to RadarX's user. Quotes come from Twelve Data's
 * official API (free key, "free for a lifetime"; Stooq blocks bots in robots.txt and Yahoo's terms
 * forbid automated use, so neither is used). Indian IT is covered twice: US-listed ADRs (INFY, WIT —
 * on the free US plan) and NSE listings, which may need a paid plan; a failing symbol shows as such.
 */
export interface Stock {
  symbol: string;
  /** Twelve Data exchange code when not a US listing */
  exchange?: string;
  name: string;
  domain: string;
  group: "AI & chips" | "Big Tech" | "India";
  /** TradingView symbol for the public widgets (EXCHANGE:SYMBOL) */
  tv?: string;
}

export const WATCHLIST: Stock[] = [
  { symbol: "NVDA", name: "NVIDIA", domain: "nvidia.com", group: "AI & chips", tv: "NASDAQ:NVDA" },
  { symbol: "AMD", name: "AMD", domain: "amd.com", group: "AI & chips", tv: "NASDAQ:AMD" },
  { symbol: "TSM", name: "TSMC", domain: "tsmc.com", group: "AI & chips", tv: "NYSE:TSM" },
  { symbol: "AVGO", name: "Broadcom", domain: "broadcom.com", group: "AI & chips", tv: "NASDAQ:AVGO" },
  { symbol: "MSFT", name: "Microsoft", domain: "microsoft.com", group: "Big Tech", tv: "NASDAQ:MSFT" },
  { symbol: "GOOGL", name: "Alphabet", domain: "google.com", group: "Big Tech", tv: "NASDAQ:GOOGL" },
  { symbol: "AAPL", name: "Apple", domain: "apple.com", group: "Big Tech", tv: "NASDAQ:AAPL" },
  { symbol: "AMZN", name: "Amazon", domain: "amazon.com", group: "Big Tech", tv: "NASDAQ:AMZN" },
  { symbol: "META", name: "Meta", domain: "meta.com", group: "Big Tech", tv: "NASDAQ:META" },
  { symbol: "INFY", name: "Infosys (ADR)", domain: "infosys.com", group: "India", tv: "NYSE:INFY" },
  { symbol: "WIT", name: "Wipro (ADR)", domain: "wipro.com", group: "India", tv: "NYSE:WIT" },
  { symbol: "TCS", exchange: "NSE", name: "TCS", domain: "tcs.com", group: "India" },
  { symbol: "HCLTECH", exchange: "NSE", name: "HCLTech", domain: "hcltech.com", group: "India" },
  { symbol: "RELIANCE", exchange: "NSE", name: "Reliance", domain: "ril.com", group: "India" },
];

export const stockKey = (s: Pick<Stock, "symbol" | "exchange">) => (s.exchange ? `${s.symbol}:${s.exchange}` : s.symbol);

/**
 * Extra symbols for the public TradingView widgets only (no Twelve Data credits). NSE listings aren't available in
 * TradingView's free widgets, so Indian companies there are their US listings.
 */
export const TV_EXTRA: Pick<Stock, "name" | "group" | "tv">[] = [
  { name: "HDFC Bank (ADR)", group: "India", tv: "NYSE:HDB" },
  { name: "ICICI Bank (ADR)", group: "India", tv: "NYSE:IBN" },
  { name: "MakeMyTrip", group: "India", tv: "NASDAQ:MMYT" },
];
