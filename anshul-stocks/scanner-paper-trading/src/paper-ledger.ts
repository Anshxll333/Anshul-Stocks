import * as fs from 'fs';
import * as path from 'path';
import { CAPITAL, DailySummary, PaperPosition, PaperTrade } from './types';
import { applyGuardAction } from './agents/risk-guard';

/**
 * Paper-trading ledger — virtual Rs 10,000 cash, JSON file only.
 * NO broker, NO real money, NO real orders. Every entry/exit is
 * recorded with time, reason and P&L so the strategy can be judged
 * honestly over days, not on one lucky trade.
 */
export const LEDGER_PATH = path.join(__dirname, '..', 'data', 'paper-ledger.json');

export interface Ledger {
  capital: number;
  trades: PaperTrade[];
  openPositions: PaperPosition[];
}

export function emptyLedger(): Ledger {
  return { capital: CAPITAL, trades: [], openPositions: [] };
}

export function loadLedger(): Ledger {
  try {
    const raw = fs.readFileSync(LEDGER_PATH, 'utf-8');
    return JSON.parse(raw) as Ledger;
  } catch {
    return emptyLedger();
  }
}

export function saveLedger(ledger: Ledger): void {
  fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2));
}

export function openPaperPosition(
  ledger: Ledger,
  pos: Omit<PaperPosition, 'id' | 'status' | 'bookedQty'>,
): PaperPosition {
  if (ledger.openPositions.length > 0) {
    throw new Error('Only 1 paper trade at a time at full leverage — close the open position first.');
  }
  const full: PaperPosition = { ...pos, id: `PAPER-${Date.now()}`, status: 'OPEN', bookedQty: 0 };
  ledger.openPositions.push(full);
  return full;
}

/** Feed a price + time tick to the open position; closes it if Risk Guard fires. */
export function tickLedger(ledger: Ledger, symbol: string, price: number, timeHHMM: string): string {
  const pos = ledger.openPositions.find((p) => p.symbol === symbol);
  if (!pos) return 'No open paper position for ' + symbol;
  const { pos: next, action } = applyGuardAction(pos, price, timeHHMM);
  if (action.action === 'HOLD') return `HOLD ${symbol} @ Rs ${price} (${timeHHMM})`;
  if (action.action === 'BOOK_T1') {
    const idx = ledger.openPositions.indexOf(pos);
    ledger.openPositions[idx] = next;
    return `T1 BOOKED ${symbol}: ${action.exitQty} shares @ Rs ${action.exitPrice} — 50% booked, SL trailed to cost Rs ${pos.entry}`;
  }
  // Full exit.
  ledger.openPositions = ledger.openPositions.filter((p) => p !== pos);
  const trade: PaperTrade = {
    id: next.id,
    date: new Date().toISOString().slice(0, 10),
    symbol: next.symbol,
    qty: next.qty,
    entry: next.entry,
    exit: next.exitPrice ?? price,
    exitReason: next.exitReason ?? action.action,
    pnl: Math.round((next.pnl ?? 0) * 100) / 100,
    returnPctOnCapital: Math.round((((next.pnl ?? 0) / CAPITAL) * 100) * 100) / 100,
  };
  ledger.trades.push(trade);
  ledger.capital = Math.round((ledger.capital + trade.pnl) * 100) / 100;
  return `EXIT ${symbol} @ Rs ${trade.exit} (${trade.exitReason}) — P&L Rs ${trade.pnl.toLocaleString('en-IN')} | Capital now Rs ${ledger.capital.toLocaleString('en-IN')}`;
}

export function dailySummary(ledger: Ledger, date: string): DailySummary {
  const trades = ledger.trades.filter((t) => t.date === date);
  const wins = trades.filter((t) => t.pnl > 0).length;
  const losses = trades.filter((t) => t.pnl < 0).length;
  const totalPnl = trades.reduce((a, t) => a + t.pnl, 0);
  return {
    date,
    trades: trades.length,
    wins,
    losses,
    winRatePct: trades.length > 0 ? Math.round((wins / trades.length) * 100) : 0,
    totalPnl: Math.round(totalPnl * 100) / 100,
    capital: CAPITAL,
    capitalAfter: ledger.capital,
  };
}

export function formatSummary(s: DailySummary): string {
  return [
    `Paper-trading summary — ${s.date}`,
    `  Trades: ${s.trades} | Wins: ${s.wins} | Losses: ${s.losses} | Win rate: ${s.winRatePct}%`,
    `  Total P&L: Rs ${s.totalPnl.toLocaleString('en-IN')} | Capital: Rs ${s.capital.toLocaleString('en-IN')} -> Rs ${s.capitalAfter.toLocaleString('en-IN')}`,
    `  (Paper money only — no real trades, no broker.)`,
  ].join('\n');
}
