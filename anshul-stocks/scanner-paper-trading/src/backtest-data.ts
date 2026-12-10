/**
 * Backtest / dry-run replays — the last few known morning setups from
 * Anshul's 8:30 AM briefings (9-10 Dec 2026).
 *
 * These are NOT real trades and NOT tick data. Each replay uses the
 * briefing's entry / SL / targets plus a simplified intraday path built
 * from the day's reported high, low and hourly check prices. It answers
 * one question only: "what would the Risk Guard have done with this
 * setup?" — so Anshul can see the rules working before risking money.
 * Prices are approximate, taken from the briefings + hourly updates.
 */
export interface BacktestCase {
  symbol: string;
  date: string;
  entryRef: number;
  entryLow: number;
  entryHigh: number;
  stopLoss: number;
  target1: number;
  target2: number;
  /** Simplified price path: [time HH:MM, price] */
  path: [string, number][];
  note: string;
}

export const BACKTEST_CASES: BacktestCase[] = [
  {
    symbol: 'TITAN',
    date: '2026-12-09',
    entryRef: 4835,
    entryLow: 4820,
    entryHigh: 4850,
    stopLoss: 4750,
    target1: 4950,
    target2: 5020,
    path: [['09:30', 4835], ['10:08', 4824], ['11:08', 4834.9], ['12:08', 4805], ['13:08', 4785.8], ['14:08', 4784.5], ['15:08', 4804], ['15:15', 4804]],
    note: 'Day high 4929.90 — T1 4950 never hit, SL 4750 never hit. Paper exit at 15:15.',
  },
  {
    symbol: 'TRIDENT',
    date: '2026-12-09',
    entryRef: 24.55,
    entryLow: 24.4,
    entryHigh: 24.7,
    stopLoss: 24.0,
    target1: 25.2,
    target2: 25.7,
    path: [['09:30', 24.55], ['10:08', 25.12], ['11:08', 25.41], ['12:08', 25.42], ['13:08', 25.25], ['14:08', 25.34], ['15:08', 25.18], ['15:15', 25.18]],
    note: 'Day high 26.63 was a brief intraday spike not in the hourly path — in this simplified replay T1 is booked at 11:08 (Rs 25.41), SL trails to cost, rest exits at 15:15. The spike itself is not claimed as a fill.',
  },
  {
    symbol: 'SAIL',
    date: '2026-12-10',
    entryRef: 152.5,
    entryLow: 150,
    entryHigh: 152,
    stopLoss: 147.5,
    target1: 157,
    target2: 161,
    path: [['09:30', 154], ['10:08', 154], ['11:04', 152.5], ['12:08', 154.6], ['13:08', 154.35], ['14:08', 155.62], ['15:08', 155.62], ['15:15', 155.62]],
    note: 'OFS floor 148 held (day low 150.75). Day high 156.70 — T1 157 never hit, SL never hit. Paper exit at 15:15 in profit.',
  },
  {
    symbol: 'COALINDIA',
    date: '2026-12-10',
    entryRef: 392,
    entryLow: 391.5,
    entryHigh: 392.5,
    stopLoss: 388.5,
    target1: 398,
    target2: 403,
    path: [['09:30', 392.55], ['10:08', 392.55], ['11:08', 391.4], ['12:08', 390.75], ['13:08', 389.75], ['14:08', 388.8], ['15:08', 388.8], ['15:15', 388.8]],
    note: 'Breakout above R1 391.30 failed; price drifted to SL 388.50 (low 388.80 — SL not quite hit in this simplified path, so paper exit at 15:15 at a small loss).',
  },
];
