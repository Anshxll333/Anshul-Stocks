import { EXPOSURE, LEVERAGE, Quote, Signal, StageResult } from '../types';
import { trapCheck } from './trap-detector';
import { concentrationCheck } from './concentration';
import { whaleCheck } from './whale';
import { momentumCheck, volumeRatio } from './momentum';

/**
 * 06 / Commander — only emits a signal when ALL four checks pass.
 * Sizes the position for exactly Rs 50,000 exposure on Rs 10,000 capital
 * at 5x leverage. Targets use the same risk:reward shape as Anshul's
 * morning briefings: T1 ≈ 1.7x the risk, T2 ≈ 2.9x the risk.
 * Max 2 signals per day (enforced by the scanner), 1 marked BEST SETUP.
 */
export function sizePosition(entryRef: number, stopLoss: number): {
  qty: number;
  exposure: number;
  margin: number;
  maxLoss: number;
} {
  if (entryRef <= 0 || stopLoss <= 0 || stopLoss >= entryRef) {
    throw new Error('Invalid entry / stop-loss for sizing: SL must be below entry');
  }
  const qty = Math.max(1, Math.floor(EXPOSURE / entryRef));
  const exposure = qty * entryRef;
  const margin = exposure / LEVERAGE;
  const maxLoss = qty * (entryRef - stopLoss);
  return { qty, exposure, margin, maxLoss };
}

export function buildSignal(q: Quote, opts?: { stopLossPct?: number }): Signal {
  // Entry band: CMP ±0.5% (a realistic intraday entry zone, not a single tick).
  const entryRef = q.cmp;
  const entryLow = round2(entryRef * 0.995);
  const entryHigh = round2(entryRef * 1.005);
  // Default SL: 1% below entry for liquid large-caps, or the day's low
  // if that is closer. Caller (backtest) can pass an explicit SL instead.
  const slPct = opts?.stopLossPct ?? 0.01;
  const stopLoss = round2(Math.min(entryRef * (1 - slPct), q.dayLow > 0 ? q.dayLow : entryRef * (1 - slPct)));
  const risk = entryRef - stopLoss;
  const target1 = round2(entryRef + risk * 1.7);
  const target2 = round2(entryRef + risk * 2.9);
  const { qty, exposure, margin, maxLoss } = sizePosition(entryRef, stopLoss);
  return {
    symbol: q.symbol,
    name: q.name,
    entryLow,
    entryHigh,
    entryRef: round2(entryRef),
    qty,
    exposure: round2(exposure),
    margin: round2(margin),
    target1,
    target2,
    stopLoss,
    maxLoss: round2(maxLoss),
    reward1: round2(qty * (target1 - entryRef)),
    reward2: round2(qty * (target2 - entryRef)),
    riskReward1: 1.7,
    riskReward2: 2.9,
    isBestSetup: false,
    volumeRatio: round2(volumeRatio(q)),
    reasons: [],
  };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Run all four gates for one quote. Returns the signal only if all pass. */
export function commanderCheck(q: Quote): { signal: Signal | null; stages: StageResult[] } {
  const stages = [trapCheck(q), concentrationCheck(q), whaleCheck(q), momentumCheck(q)];
  const failed = stages.filter((s) => !s.passed);
  if (failed.length > 0) return { signal: null, stages };
  const signal = buildSignal(q);
  signal.reasons = stages.flatMap((s) => s.reasons);
  return { signal, stages };
}
