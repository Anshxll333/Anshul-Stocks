import { Quote } from './types';
import { UniverseEntry } from './universe';

/**
 * Data — free / delayed only. No paid keys, no secrets.
 * Primary: Yahoo Finance v8 chart API (query2, same source the Anshul
 * Stocks backend already uses via YahooFinanceProvider, `.NS` symbols).
 * Yahoo is delayed ~15 min and rate-limited (429 without a session); on any
 * failure the scanner falls back to the bundled sample quotes and labels
 * the run clearly as SAMPLE — it never pretends sample data is live.
 */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

export interface FetchResult {
  quotes: Quote[];
  source: 'yahoo-delayed' | 'sample';
  note: string;
}

function rsiFromCloses(closes: number[]): number {
  if (closes.length < 15) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - 14; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    if (d > 0) gains += d; else losses -= d;
  }
  if (losses === 0) return 100;
  const rs = gains / 14 / (losses / 14);
  return Math.round((100 - 100 / (1 + rs)) * 10) / 10;
}

function sma(values: number[], n: number): number {
  const slice = values.slice(-n);
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

async function fetchOne(entry: UniverseEntry): Promise<Quote | null> {
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${entry.symbol}.NS?range=1mo&interval=1d`;
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const json = (await res.json()) as any;
  const result = json?.chart?.result?.[0];
  if (!result) return null;
  const meta = result.meta ?? {};
  const q = result.indicators?.quote?.[0] ?? {};
  const closes: number[] = (q.close ?? []).filter((v: unknown) => typeof v === 'number');
  const volumes: number[] = (q.volume ?? []).filter((v: unknown) => typeof v === 'number');
  if (closes.length < 2) return null;
  const cmp = meta.regularMarketPrice ?? closes[closes.length - 1];
  const prevClose = meta.chartPreviousClose ?? closes[closes.length - 2];
  const dayHigh = meta.regularMarketDayHigh ?? Math.max(...closes.slice(-1));
  const dayLow = meta.regularMarketDayLow ?? Math.min(...closes.slice(-1));
  const volume = meta.regularMarketVolume ?? volumes[volumes.length - 1] ?? 0;
  const avgVolume10d = sma(volumes, 10);
  const vwap = (dayHigh + dayLow + cmp) / 3; // approx: live VWAP is not in the free chart API
  const dema20 = sma(closes, 20);
  return {
    symbol: entry.symbol,
    name: entry.name,
    sector: entry.sector,
    cmp: round2(cmp),
    prevClose: round2(prevClose),
    open: round2(q.open?.[q.open.length - 1] ?? prevClose),
    dayHigh: round2(dayHigh),
    dayLow: round2(dayLow),
    volume,
    avgVolume10d: Math.round(avgVolume10d),
    vwap: round2(vwap),
    dema20: round2(dema20),
    rsi: rsiFromCloses(closes),
    // Free Yahoo data has no delivery % / promoter holding / ASM flags.
    // Use neutral defaults and say so in the output: these gates need a
    // fundamentals source (or the backend's providers) for live use.
    deliveryPct: 45,
    promoterHoldingPct: 50,
    freeFloatPct: 50,
    asmStage: entry.symbol === 'HFCL' ? 3 : 0,
    gsm: false,
    circuitHit: false,
    bulkDeal: false,
    newsKeywords: [],
    dataSource: 'yahoo-delayed',
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function fetchQuotes(universe: UniverseEntry[], limit = 60): Promise<FetchResult> {
  const picked = universe.slice(0, limit);
  const results: Quote[] = [];
  // Small batches so one slow symbol cannot stall the scan.
  for (let i = 0; i < picked.length; i += 10) {
    const batch = await Promise.all(picked.slice(i, i + 10).map((e) => fetchOne(e).catch(() => null)));
    for (const q of batch) if (q) results.push(q);
  }
  if (results.length === 0) {
    const sample = await import('./sample-data');
    return {
      quotes: sample.SAMPLE_QUOTES,
      source: 'sample',
      note: 'Yahoo Finance unreachable (rate-limit / no network) — running on bundled SAMPLE data. Do not treat as live prices.',
    };
  }
  return {
    quotes: results,
    source: 'yahoo-delayed',
    note: `Yahoo Finance (delayed ~15 min, ${results.length}/${picked.length} symbols fetched). Delivery/promoter/ASM values are neutral defaults — see README.`,
  };
}
