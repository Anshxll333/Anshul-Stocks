import { Quote, StageResult } from '../types';

/**
 * 03 / Concentration Check — the Indian equivalent of the Bundle Detector.
 * Reject when too much of the company sits in too few hands, or when
 * almost nobody is actually taking delivery (pure intraday churn).
 */
export const MAX_PROMOTER_HOLDING = 75; // % — above this, free float is thin
export const MIN_FREE_FLOAT = 10; // %
export const MIN_DELIVERY_PCT = 20; // % — below this, moves are mostly churn

export function concentrationCheck(q: Quote): StageResult {
  const reasons: string[] = [];
  if (q.promoterHoldingPct > MAX_PROMOTER_HOLDING) reasons.push(`promoter holding ${q.promoterHoldingPct}% above ${MAX_PROMOTER_HOLDING}% — thin free float`);
  if (q.freeFloatPct < MIN_FREE_FLOAT) reasons.push(`free float ${q.freeFloatPct}% below ${MIN_FREE_FLOAT}%`);
  if (q.deliveryPct < MIN_DELIVERY_PCT) reasons.push(`delivery ${q.deliveryPct}% below ${MIN_DELIVERY_PCT}% — mostly intraday churn, no real buying`);
  return {
    stage: '03 Concentration Check',
    passed: reasons.length === 0,
    reasons: reasons.length > 0 ? reasons : ['promoter / free-float / delivery within limits'],
  };
}
