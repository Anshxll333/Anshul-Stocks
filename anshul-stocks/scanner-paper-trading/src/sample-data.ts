import { Quote } from './types';

/**
 * Bundled SAMPLE quotes — used only when Yahoo is unreachable, and
 * clearly labelled as sample in every output. Prices are approximate
 * snapshots from 9-10 Dec 2026 briefings, NOT live prices.
 * SAIL and Coal India are the 10 Dec morning setups; Titan/Trident the
 * 9 Dec setups. HFCL is included deliberately as an ASM Stage-3 reject.
 */
function base(over: Partial<Quote> & { symbol: string; name: string }): Quote {
  const cmp = over.cmp ?? 100;
  return {
    sector: '—',
    prevClose: cmp,
    open: cmp,
    dayHigh: cmp * 1.02,
    dayLow: cmp * 0.99,
    volume: 5_000_000,
    avgVolume10d: 3_000_000,
    vwap: cmp * 0.99,
    dema20: cmp * 0.98,
    rsi: 55,
    deliveryPct: 45,
    promoterHoldingPct: 50,
    freeFloatPct: 50,
    asmStage: 0,
    gsm: false,
    circuitHit: false,
    bulkDeal: false,
    newsKeywords: [],
    dataSource: 'sample',
    ...over,
    cmp,
  };
}

export const SAMPLE_QUOTES: Quote[] = [
  base({ symbol: 'SAIL', name: 'Steel Authority of India', sector: 'Metals', cmp: 152.5, prevClose: 162.25, dayHigh: 156.7, dayLow: 150.75, volume: 39_000_000, avgVolume10d: 5_000_000, vwap: 151, dema20: 150, rsi: 42, deliveryPct: 48, bulkDeal: true, newsKeywords: ['OFS', 'floor price 148'] }),
  base({ symbol: 'COALINDIA', name: 'Coal India', sector: 'Mining', cmp: 392.55, prevClose: 389.2, dayHigh: 393.1, dayLow: 389.1, volume: 6_900_000, avgVolume10d: 8_790_000, vwap: 391, dema20: 395, rsi: 44, deliveryPct: 40, newsKeywords: ['solar LoA', '8000 cr'] }),
  base({ symbol: 'TITAN', name: 'Titan Company', sector: 'Consumer', cmp: 4834.9, prevClose: 4828.7, dayHigh: 4929.9, dayLow: 4781, volume: 6_310_000, avgVolume10d: 11_200_000, vwap: 4892, dema20: 4750, rsi: 58, deliveryPct: 42, newsKeywords: ['jewellery demand'] }),
  base({ symbol: 'TRIDENT', name: 'Trident Ltd', sector: 'Textiles', cmp: 25.41, prevClose: 24.44, dayHigh: 26.63, dayLow: 24.5, volume: 88_000_000, avgVolume10d: 9_000_000, vwap: 25.0, dema20: 24.0, rsi: 68, deliveryPct: 55, bulkDeal: false, newsKeywords: ['US patent'] }),
  base({ symbol: 'HFCL', name: 'HFCL', sector: 'Telecom', cmp: 181.34, prevClose: 172.7, dayHigh: 181.34, dayLow: 175, volume: 20_000_000, avgVolume10d: 8_000_000, vwap: 178, dema20: 170, rsi: 72, deliveryPct: 50, asmStage: 3, newsKeywords: ['demerger'] }),
  base({ symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', cmp: 1520, prevClose: 1515, dayHigh: 1530, dayLow: 1510, volume: 4_000_000, avgVolume10d: 5_000_000, vwap: 1518, dema20: 1500, rsi: 52, deliveryPct: 44, newsKeywords: [] }),
];
