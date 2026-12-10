import { Quote, StageResult } from '../types';

/**
 * 01 / Scout — finds movers in the liquid universe.
 * A stock is "interesting" if it is moving on volume or has a news trigger.
 * The Scout never approves a trade on its own; it only shortlists.
 */
export const NEWS_TRIGGERS = [
  'results', 'order', 'contract', 'deal', 'ofS', 'block deal', 'patent',
  'approval', 'launch', 'upgrade', 'downgrade', 'buyback', 'dividend',
];

export function scoutShortlist(quotes: Quote[]): { quote: Quote; reasons: string[] }[] {
  const out: { quote: Quote; reasons: string[] }[] = [];
  for (const q of quotes) {
    const reasons: string[] = [];
    const volumeRatio = q.avgVolume10d > 0 ? q.volume / q.avgVolume10d : 0;
    const dayMovePct = q.prevClose > 0 ? ((q.cmp - q.prevClose) / q.prevClose) * 100 : 0;
    if (volumeRatio >= 1.2) reasons.push(`volume ${volumeRatio.toFixed(2)}x 10-day avg`);
    if (Math.abs(dayMovePct) >= 1) reasons.push(`day move ${dayMovePct.toFixed(2)}%`);
    if (q.newsKeywords.length > 0) reasons.push(`news: ${q.newsKeywords.join(', ')}`);
    if (q.cmp > q.dayHigh * 0.99 && q.cmp > q.prevClose) reasons.push('near day high');
    if (reasons.length > 0) out.push({ quote: q, reasons });
  }
  // Highest volume ratio first.
  out.sort((a, b) => {
    const ra = a.quote.avgVolume10d ? a.quote.volume / a.quote.avgVolume10d : 0;
    const rb = b.quote.avgVolume10d ? b.quote.volume / b.quote.avgVolume10d : 0;
    return rb - ra;
  });
  return out;
}

export function scoutStage(quotes: Quote[]): StageResult {
  const shortlist = scoutShortlist(quotes);
  return {
    stage: '01 Scout',
    passed: shortlist.length > 0,
    reasons: shortlist.length > 0
      ? [`${shortlist.length} mover(s) shortlisted from ${quotes.length} stocks`]
      : ['No mover found in the liquid universe'],
  };
}
