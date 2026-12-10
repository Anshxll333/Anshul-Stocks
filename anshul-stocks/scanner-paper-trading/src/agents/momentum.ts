import { Quote, StageResult } from '../types';

/**
 * 05 / Momentum Detector — the Indian equivalent of the volume-tripling check.
 * A 3x volume jump in 5 minutes is a memecoin rule; for liquid Indian
 * large/mid-caps we require volume >= 1.5x the 10-day average, price above
 * VWAP and above the 20 DEMA, RSI below 75 (not overbought), and a break
 * above the R1 pivot.
 */
export const MIN_VOLUME_RATIO = 1.5;
export const MAX_RSI = 75;

export function pivotR1(q: Quote): number {
  const pivot = (q.dayHigh + q.dayLow + q.prevClose) / 3;
  return 2 * pivot - q.dayLow;
}

export function volumeRatio(q: Quote): number {
  return q.avgVolume10d > 0 ? q.volume / q.avgVolume10d : 0;
}

export function momentumCheck(q: Quote): StageResult {
  const vr = volumeRatio(q);
  const r1 = pivotR1(q);
  const reasons: string[] = [];
  if (vr < MIN_VOLUME_RATIO) reasons.push(`volume ${vr.toFixed(2)}x below ${MIN_VOLUME_RATIO}x 10-day avg`);
  if (q.cmp <= q.vwap) reasons.push(`CMP Rs ${q.cmp} below VWAP Rs ${q.vwap.toFixed(2)}`);
  if (q.cmp <= q.dema20) reasons.push(`CMP Rs ${q.cmp} below 20 DEMA Rs ${q.dema20.toFixed(2)}`);
  if (q.rsi >= MAX_RSI) reasons.push(`RSI ${q.rsi} >= ${MAX_RSI} — overbought`);
  if (q.cmp <= r1) reasons.push(`CMP Rs ${q.cmp} below R1 pivot Rs ${r1.toFixed(2)} — no breakout yet`);
  return {
    stage: '05 Momentum Detector',
    passed: reasons.length === 0,
    reasons: reasons.length > 0
      ? reasons
      : [`volume ${vr.toFixed(2)}x, above VWAP + 20 DEMA, RSI ${q.rsi}, above R1 Rs ${r1.toFixed(2)}`],
  };
}
