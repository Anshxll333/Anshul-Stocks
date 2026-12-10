import { Quote, Signal, StageResult } from './types';
import { scoutShortlist } from './agents/scout';
import { commanderCheck } from './agents/commander';

export interface ScanResult {
  signals: Signal[];
  rejected: { symbol: string; failedStages: string[]; reasons: string[] }[];
  shortlisted: number;
  scanned: number;
  dataSource: 'yahoo-delayed' | 'sample';
  note: string;
}

/**
 * Full pipeline: Scout shortlists movers -> Commander runs the 4 gates
 * (Trap / Concentration / Whale / Momentum) -> at most 2 signals, the
 * strongest (highest volume ratio) marked BEST SETUP.
 */
export function runScan(quotes: Quote[], dataSource: ScanResult['dataSource'], note: string): ScanResult {
  const shortlist = scoutShortlist(quotes);
  const signals: Signal[] = [];
  const rejected: ScanResult['rejected'] = [];
  for (const { quote } of shortlist) {
    const { signal, stages } = commanderCheck(quote);
    if (signal) {
      signal.reasons = stages.flatMap((s: StageResult) => s.reasons);
      signals.push(signal);
    } else {
      const failed = stages.filter((s) => !s.passed);
      rejected.push({
        symbol: quote.symbol,
        failedStages: failed.map((s) => s.stage),
        reasons: failed.flatMap((s) => s.reasons),
      });
    }
  }
  signals.sort((a, b) => b.volumeRatio - a.volumeRatio);
  const top = signals.slice(0, 2);
  if (top.length > 0) top[0].isBestSetup = true;
  return { signals: top, rejected, shortlisted: shortlist.length, scanned: quotes.length, dataSource, note };
}

export function formatSignal(s: Signal): string {
  const lines = [
    `${s.isBestSetup ? '⭐ BEST SETUP' : 'Setup 2'} — ${s.symbol} (${s.name})`,
    `  Entry: Rs ${s.entryLow}–${s.entryHigh} (ref Rs ${s.entryRef}) | Qty: ${s.qty} shares`,
    `  Exposure: Rs ${s.exposure.toLocaleString('en-IN')} | Margin: ~Rs ${s.margin.toLocaleString('en-IN')} (5x on Rs 10,000 capital)`,
    `  Target 1: Rs ${s.target1} (+Rs ${s.reward1.toLocaleString('en-IN')}) | Target 2: Rs ${s.target2} (+Rs ${s.reward2.toLocaleString('en-IN')})`,
    `  Stop-loss: Rs ${s.stopLoss} | Max loss if SL hits: Rs ${s.maxLoss.toLocaleString('en-IN')} (${((s.maxLoss / 10_000) * 100).toFixed(1)}% of capital)`,
    `  Risk:Reward: ${s.riskReward1}:1 (T1) / ${s.riskReward2}:1 (T2) | Volume: ${s.volumeRatio}x 10-day avg`,
    `  Why: ${s.reasons.join(' | ')}`,
    `  Exit: T1 pe 50% book karo, baaki SL cost pe trail karo; 3:15 PM tak sab exit. Strict SL, no averaging down, ek time pe ek hi trade.`,
  ];
  return lines.join('\n');
}
