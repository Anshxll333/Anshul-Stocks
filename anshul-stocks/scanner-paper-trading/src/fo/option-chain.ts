import { FoPaperTrade, OptionContract } from './types';

/**
 * Option-chain helpers — pure maths + filtering on already-fetched data.
 * No fetching, no broker calls. A live chain needs a broker/exchange
 * feed (TODO: wire it only after Anshul gives the F&O spec + data source).
 */

/** Lot value in Rs for one lot at a given premium. */
export function lotValue(lotSize: number, premium: number): number {
  return lotSize * premium;
}

/** Max loss on a bought option if the premium SL is hit (per trade). */
export function foMaxLoss(lots: number, lotSize: number, entryPremium: number, slPremium: number): number {
  if (slPremium >= entryPremium) throw new Error('F&O stop-loss premium must be below entry premium for a buy');
  return lots * lotSize * (entryPremium - slPremium);
}

/** P&L on a bought option trade, in Rs. */
export function foPnl(trade: FoPaperTrade): number {
  if (trade.exitPremium === undefined) throw new Error('F&O paper trade has no exit premium yet');
  return trade.lots * trade.lotSize * (trade.exitPremium - trade.entryPremium);
}

/** Moneyness of a contract vs the underlying spot price. */
export function moneyness(c: OptionContract): 'ITM' | 'ATM' | 'OTM' {
  const diff = c.underlyingPrice - c.strike;
  if (c.type === 'CE') return diff > 0 ? 'ITM' : diff === 0 ? 'ATM' : 'OTM';
  return diff < 0 ? 'ITM' : diff === 0 ? 'ATM' : 'OTM';
}

/** ATM strike for a chain, given spot and strike step. */
export function atmStrike(spot: number, step: number): number {
  return Math.round(spot / step) * step;
}

/**
 * Filter a chain to strikes near ATM. TODO (Anshul): how many strikes
 * either side does he want to watch? Default 5 is a placeholder.
 */
export function nearAtmChain(chain: OptionContract[], spot: number, step: number, strikesEachSide = 5): OptionContract[] {
  const atm = atmStrike(spot, step);
  return chain.filter((c) => Math.abs(c.strike - atm) <= strikesEachSide * step);
}

/** Sample chain (NIFTY, expiry 2026-12-17, spot 25,900) — for shape-testing only. */
export const SAMPLE_NIFTY_CHAIN: OptionContract[] = [
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 25800, type: 'CE', lotSize: 25, premium: 145.5, iv: 12.4, oi: 120000, oiChange: 8500, underlyingPrice: 25900, dataSource: 'sample' },
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 25900, type: 'CE', lotSize: 25, premium: 92.3, iv: 12.1, oi: 210000, oiChange: 12000, underlyingPrice: 25900, dataSource: 'sample' },
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 26000, type: 'CE', lotSize: 25, premium: 54.8, iv: 11.8, oi: 180000, oiChange: -4000, underlyingPrice: 25900, dataSource: 'sample' },
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 25800, type: 'PE', lotSize: 25, premium: 48.2, iv: 12.6, oi: 95000, oiChange: -2000, underlyingPrice: 25900, dataSource: 'sample' },
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 25900, type: 'PE', lotSize: 25, premium: 88.7, iv: 12.2, oi: 195000, oiChange: 9000, underlyingPrice: 25900, dataSource: 'sample' },
  { underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 26000, type: 'PE', lotSize: 25, premium: 142.1, iv: 12.5, oi: 140000, oiChange: 6000, underlyingPrice: 25900, dataSource: 'sample' },
];
