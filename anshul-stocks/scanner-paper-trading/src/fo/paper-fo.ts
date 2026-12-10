import { FO_CONFIG_TEMPLATE, FO_ENABLED, FoConfig, FoPaperTrade } from './types';
import { foMaxLoss, foPnl } from './option-chain';

/**
 * Paper F&O ledger — DISABLED by default.
 *
 * `openFoPaperTrade()` refuses to run while FO is disabled, so no F&O
 * paper trade can be created accidentally before Anshul gives his spec.
 * To enable (only after his spec arrives): set `enabled: true` in a
 * FoConfig passed to `validateFoConfig()` and use that config — never
 * flip FO_ENABLED silently in code.
 *
 * TODO hooks (Anshul to specify):
 *  - entry/exit rules, which expiries, hedging, max loss per trade,
 *    max lots per trade, trading window (see FoConfig in types.ts).
 */

export function validateFoConfig(config: FoConfig): string[] {
  const missing: string[] = [];
  if (!config.enabled) missing.push('F&O is disabled — enable only after Anshul gives the F&O spec');
  if (config.underlyings.length === 0) missing.push('underlyings: which underlyings? (NIFTY / BANKNIFTY / stocks?)');
  if (!config.expiryRule) missing.push('expiryRule: weekly / monthly / 0DTE?');
  if (!config.entryRule) missing.push('entryRule: what triggers an F&O entry?');
  if (!config.exitRule) missing.push('exitRule: premium SL %, target %, time exit?');
  if (config.maxLossPerTradeRs === null) missing.push('maxLossPerTradeRs: max loss per trade in Rs?');
  if (config.maxLotsPerTrade === null) missing.push('maxLotsPerTrade: max lots per trade?');
  if (!config.hedging) missing.push('hedging: hedge every trade, or naked?');
  if (!config.tradingWindow) missing.push('tradingWindow: which days/times, expiry-day trading or not?');
  return missing;
}

/** The current (empty) config — every F&O spec field is still open. */
export function currentFoConfig(): FoConfig {
  return { ...FO_CONFIG_TEMPLATE };
}

export function openFoPaperTrade(
  trade: Omit<FoPaperTrade, 'id' | 'status' | 'pnl'>,
): FoPaperTrade {
  if (!FO_ENABLED) {
    throw new Error(
      'F&O paper trading is DISABLED (stub only). Anshul has not yet given the F&O strategy / lot sizing / risk rules — do not enable until he does.',
    );
  }
  const maxLoss = foMaxLoss(trade.lots, trade.lotSize, trade.entryPremium, trade.stopLossPremium);
  void maxLoss;
  return { ...trade, id: `FO-PAPER-${Date.now()}`, status: 'OPEN' };
}

export function closeFoPaperTrade(trade: FoPaperTrade, exitPremium: number, reason: string): FoPaperTrade {
  const closed: FoPaperTrade = { ...trade, exitPremium, exitReason: reason, status: reason === 'SL' ? 'CLOSED_SL' : reason === 'TARGET' ? 'CLOSED_TARGET' : 'CLOSED_TIME_EXIT' };
  closed.pnl = Math.round(foPnl(closed) * 100) / 100;
  return closed;
}
