import { PaperPosition } from '../types';

/**
 * 07 / Risk Guard — paper-position monitor.
 * Checks a position on every price tick (in the prototype: on every
 * update() call) and exits immediately when a rule fires:
 *  - price <= SL  -> hard exit at SL (no averaging down, ever)
 *  - price >= T1 and nothing booked yet -> book 50%, trail SL to cost
 *  - price >= T2  -> book the rest
 *  - time >= 15:15 IST -> time exit, whatever the price
 * Returns 'HOLD' when nothing fires. Never re-enters the same stock
 * after an exit on the same day.
 */
export type GuardAction =
  | { action: 'HOLD' }
  | { action: 'BOOK_T1'; exitQty: number; exitPrice: number }
  | { action: 'EXIT_SL'; exitPrice: number }
  | { action: 'EXIT_T2'; exitPrice: number }
  | { action: 'EXIT_TIME'; exitPrice: number };

export function minutesSinceMidnight(timeHHMM: string): number {
  const [h, m] = timeHHMM.split(':').map(Number);
  return h * 60 + m;
}

export function riskGuardCheck(pos: PaperPosition, price: number, timeHHMM: string): GuardAction {
  if (pos.status !== 'OPEN' && pos.status !== 'CLOSED_T1_BOOKED') return { action: 'HOLD' };
  if (minutesSinceMidnight(timeHHMM) >= 15 * 60 + 15) return { action: 'EXIT_TIME', exitPrice: price };
  if (price <= pos.stopLoss) return { action: 'EXIT_SL', exitPrice: pos.stopLoss };
  if (price >= pos.target2) return { action: 'EXIT_T2', exitPrice: price };
  if (pos.status === 'OPEN' && price >= pos.target1) {
    return { action: 'BOOK_T1', exitQty: Math.floor(pos.qty / 2), exitPrice: price };
  }
  return { action: 'HOLD' };
}

/** Apply a guard action to a position (mutates a copy, returns the copy). */
export function applyGuardAction(pos: PaperPosition, price: number, timeHHMM: string): { pos: PaperPosition; action: GuardAction } {
  const action = riskGuardCheck(pos, price, timeHHMM);
  const next: PaperPosition = { ...pos };
  if (action.action === 'HOLD') return { pos: next, action };
  if (action.action === 'BOOK_T1') {
    next.bookedQty += action.exitQty;
    next.bookedPnl = (pos.bookedPnl ?? 0) + action.exitQty * (action.exitPrice - pos.entry);
    next.status = 'CLOSED_T1_BOOKED';
    // Trail the stop-loss to cost once T1 is booked.
    next.stopLoss = pos.entry;
    return { pos: next, action };
  }
  next.status =
    action.action === 'EXIT_SL' ? 'CLOSED_SL' : action.action === 'EXIT_T2' ? 'CLOSED_T2' : 'CLOSED_TIME_EXIT';
  next.exitPrice = action.exitPrice;
  next.exitTime = timeHHMM;
  next.exitReason = action.action;
  const remainingQty = pos.qty - pos.bookedQty;
  const bookedPnl = pos.bookedPnl ?? 0;
  next.pnl = bookedPnl + remainingQty * (action.exitPrice - pos.entry);
  return { pos: next, action };
}
