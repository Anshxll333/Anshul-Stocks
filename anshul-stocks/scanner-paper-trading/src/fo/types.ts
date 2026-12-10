/**
 * F&O module — FUTURE-READY STUB, DISABLED BY DEFAULT, PAPER-ONLY.
 *
 * Anshul (10 Dec 2026, 15:08 IST) asked for F&O to be added to this
 * scanner / paper-trading agent too, and said he will explain in detail
 * later what to do in F&O. This module therefore defines ONLY the data
 * model + paper-ledger shapes + the TODO hooks where his specs will plug
 * in. It does NOT implement a strategy, lot sizing, or risk rules —
 * those must come from Anshul. Do not guess them.
 *
 * Nothing in this folder places a real F&O order or calls a broker.
 * `FO_ENABLED` is false and `openFoPaperTrade()` refuses to run while
 * it is false.
 */

export const FO_ENABLED = false;

/** Index / stock underlyings the F&O stub knows about. */
export type FoUnderlying = 'NIFTY' | 'BANKNIFTY' | 'SENSEX' | 'FINNIFTY' | 'STOCK';

export type OptionType = 'CE' | 'PE';

/** One option contract on an option chain. */
export interface OptionContract {
  underlying: FoUnderlying;
  /** e.g. 'NIFTY' or a stock symbol for stock options */
  symbol: string;
  /** Expiry date, YYYY-MM-DD */
  expiry: string;
  strike: number;
  type: OptionType;
  /** Lot size in units of the underlying (e.g. NIFTY 25, BANKNIFTY 15) */
  lotSize: number;
  /** Option premium in Rs (per unit) */
  premium: number;
  /** Implied volatility, % — null when unavailable */
  iv: number | null;
  /** Open interest (contracts) */
  oi: number;
  /** Change in OI vs previous session */
  oiChange: number;
  /** Underlying spot price at the time of the quote */
  underlyingPrice: number;
  /** Where the quote came from */
  dataSource: 'sample' | 'broker' | 'exchange-delayed';
}

/** A paper F&O trade. Premium-based SL/target, like the equity side. */
export interface FoPaperTrade {
  id: string;
  date: string;
  underlying: FoUnderlying;
  symbol: string;
  expiry: string;
  strike: number;
  type: OptionType;
  /** Number of lots (NOT units) */
  lots: number;
  lotSize: number;
  entryPremium: number;
  exitPremium?: number;
  stopLossPremium: number;
  targetPremium: number;
  status: 'OPEN' | 'CLOSED_SL' | 'CLOSED_TARGET' | 'CLOSED_TIME_EXIT' | 'CLOSED_MANUAL';
  exitReason?: string;
  /** P&L in Rs = lots x lotSize x (exitPremium - entryPremium) for a buy */
  pnl?: number;
}

/**
 * Config that Anshul still has to specify. Every field is a TODO hook —
 * the scanner must not invent values for these.
 */
export interface FoConfig {
  enabled: boolean;
  /** TODO (Anshul): which underlyings? NIFTY only, or BANKNIFTY / stocks too? */
  underlyings: FoUnderlying[];
  /** TODO (Anshul): which expiry — weekly, monthly, 0DTE? */
  expiryRule: string | null;
  /** TODO (Anshul): entry rule — e.g. breakout, PCR, OI change, IV? */
  entryRule: string | null;
  /** TODO (Anshul): exit rule — premium SL %, target %, time exit? */
  exitRule: string | null;
  /** TODO (Anshul): max loss per trade in Rs, and max lots per trade. */
  maxLossPerTradeRs: number | null;
  maxLotsPerTrade: number | null;
  /** TODO (Anshul): hedging — hedge every trade, or naked? */
  hedging: string | null;
  /** TODO (Anshul): which days/times — expiry-day trading or not? */
  tradingWindow: string | null;
}

export const FO_CONFIG_TEMPLATE: FoConfig = {
  enabled: false,
  underlyings: [],
  expiryRule: null,
  entryRule: null,
  exitRule: null,
  maxLossPerTradeRs: null,
  maxLotsPerTrade: null,
  hedging: null,
  tradingWindow: null,
};
