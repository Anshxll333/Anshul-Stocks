import { Quote, StageResult } from '../types';

/**
 * 02 / Trap Detector — the Indian equivalent of the pump.fun Rug Pull Detector.
 * There are no "rug pulls" on NSE, but there are traps: penny stocks,
 * illiquid names, ASM/GSM-stage stocks (100% margin, no intraday leverage),
 * and circuit-locked stocks you cannot exit cleanly.
 * First question, as in the bot Anshul saw: can you get OUT?
 */
export const MIN_PRICE = 25; // below this = penny territory for a Rs 50k position
export const MIN_AVG_VOLUME = 500_000; // shares/day

export function trapCheck(q: Quote): StageResult {
  const reasons: string[] = [];
  if (q.cmp < MIN_PRICE) reasons.push(`price Rs ${q.cmp} below Rs ${MIN_PRICE} — penny stock`);
  if (q.avgVolume10d < MIN_AVG_VOLUME) reasons.push(`10-day avg volume ${q.avgVolume10d.toLocaleString('en-IN')} below ${MIN_AVG_VOLUME.toLocaleString('en-IN')} — illiquid`);
  if (q.asmStage >= 2) reasons.push(`ASM Stage-${q.asmStage} — intraday leverage not allowed (100% margin)`);
  if (q.gsm) reasons.push('GSM-stage stock — surveillance, avoid');
  if (q.circuitHit) reasons.push('circuit hit today — cannot exit cleanly');
  return {
    stage: '02 Trap Detector',
    passed: reasons.length === 0,
    reasons: reasons.length > 0 ? reasons : ['liquid, no ASM/GSM, no circuit — exit possible'],
  };
}
