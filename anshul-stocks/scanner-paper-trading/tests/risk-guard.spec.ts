import { PaperPosition } from '../src/types';
import { riskGuardCheck, applyGuardAction } from '../src/agents/risk-guard';

function pos(over: Partial<PaperPosition> = {}): PaperPosition {
  return {
    id: 'T1', symbol: 'SAIL', qty: 320, entry: 152.5, entryTime: '09:45',
    stopLoss: 147.5, target1: 157, target2: 161, status: 'OPEN', bookedQty: 0, ...over,
  };
}

describe('07 Risk Guard', () => {
  it('holds inside the range', () => {
    expect(riskGuardCheck(pos(), 154, '12:00').action).toBe('HOLD');
  });
  it('exits at stop-loss when price falls to SL', () => {
    expect(riskGuardCheck(pos(), 147.5, '12:00').action).toBe('EXIT_SL');
    expect(riskGuardCheck(pos(), 147, '12:00').action).toBe('EXIT_SL');
  });
  it('books 50% at T1 and trails SL to cost', () => {
    const { pos: next, action } = applyGuardAction(pos(), 157.5, '11:30');
    expect(action.action).toBe('BOOK_T1');
    expect(next.bookedQty).toBe(160);
    expect(next.stopLoss).toBe(152.5);
    expect(next.status).toBe('CLOSED_T1_BOOKED');
  });
  it('exits the rest at T2', () => {
    const booked = { ...pos(), status: 'CLOSED_T1_BOOKED' as const, bookedQty: 160, stopLoss: 152.5 };
    expect(riskGuardCheck(booked, 161.5, '13:00').action).toBe('EXIT_T2');
  });
  it('exits everything at 15:15 even in profit', () => {
    expect(riskGuardCheck(pos(), 155, '15:15').action).toBe('EXIT_TIME');
    expect(riskGuardCheck(pos(), 155, '15:30').action).toBe('EXIT_TIME');
  });
  it('does not exit before 15:15', () => {
    expect(riskGuardCheck(pos(), 155, '15:14').action).toBe('HOLD');
  });
  it('full exit records P&L: SL exit on 320 shares loses 320 x Rs 5 = Rs 1,600', () => {
    const { pos: next } = applyGuardAction(pos(), 147, '12:00');
    expect(next.status).toBe('CLOSED_SL');
    expect(next.pnl).toBe(-1600);
  });
});
