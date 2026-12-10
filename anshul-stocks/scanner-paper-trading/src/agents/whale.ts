import { Quote, StageResult } from '../types';

/**
 * 04 / Whale Detector — the Indian equivalent of the Smart-Wallet check.
 * We cannot see individual wallets on NSE, so we use proxies: a delivery
 * spike (real buyers taking shares home), a bulk/block deal, or volume
 * far above normal with delivery holding up. At least one strong signal
 * is required — a price move on pure intraday volume alone is not enough.
 */
export const MIN_DELIVERY_FOR_WHALE = 35; // %

export function whaleCheck(q: Quote): StageResult {
  const volumeRatio = q.avgVolume10d > 0 ? q.volume / q.avgVolume10d : 0;
  const reasons: string[] = [];
  if (q.bulkDeal) reasons.push('bulk/block deal reported today');
  if (q.deliveryPct >= MIN_DELIVERY_FOR_WHALE && volumeRatio >= 1.5) {
    reasons.push(`delivery ${q.deliveryPct}% with volume ${volumeRatio.toFixed(2)}x — real buying, not just churn`);
  }
  if (q.deliveryPct >= 50) reasons.push(`delivery ${q.deliveryPct}% — strong delivery buying`);
  return {
    stage: '04 Whale Detector',
    passed: reasons.length > 0,
    reasons: reasons.length > 0 ? reasons : ['no bulk deal and no delivery spike — no smart-money signal'],
  };
}
