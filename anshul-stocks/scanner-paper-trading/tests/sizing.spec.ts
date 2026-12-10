import { sizePosition, buildSignal } from '../src/agents/commander';
import { Quote } from '../src/types';

function quote(over: Partial<Quote> = {}): Quote {
  return {
    symbol: 'SAIL', name: 'SAIL', sector: 'Metals', cmp: 152.5, prevClose: 162.25,
    open: 153, dayHigh: 156.7, dayLow: 150.75, volume: 39_000_000, avgVolume10d: 5_000_000,
    vwap: 151, dema20: 150, rsi: 42, deliveryPct: 48, promoterHoldingPct: 50,
    freeFloatPct: 50, asmStage: 0, gsm: false, circuitHit: false, bulkDeal: true,
    newsKeywords: ['OFS'], dataSource: 'sample', ...over,
  };
}

describe('position sizing — Rs 10,000 capital, 5x leverage = Rs 50,000 exposure', () => {
  it('sizes SAIL at Rs 152.50 to 327 shares (exposure just under Rs 50,000)', () => {
    const s = sizePosition(152.5, 147.5);
    expect(s.qty).toBe(327);
    expect(s.exposure).toBeLessThanOrEqual(50_000);
    expect(s.exposure).toBeGreaterThan(49_000);
    expect(s.margin).toBeCloseTo(s.exposure / 5, 2);
  });

  it('sizes a Rs 4,835 stock to 10 shares', () => {
    const s = sizePosition(4835, 4750);
    expect(s.qty).toBe(10);
    expect(s.exposure).toBe(48_350);
  });

  it('max loss = qty x (entry - SL); SAIL risk is Rs 1,635 at Rs 152.50 / SL 147.50', () => {
    const s = sizePosition(152.5, 147.5);
    expect(s.maxLoss).toBe(327 * 5);
    expect(s.maxLoss).toBe(1635);
  });

  it('rejects SL at or above entry', () => {
    expect(() => sizePosition(100, 100)).toThrow();
    expect(() => sizePosition(100, 105)).toThrow();
  });

  it('buildSignal keeps exposure <= Rs 50,000 and sets T1/T2 above entry, SL below', () => {
    const sig = buildSignal(quote());
    expect(sig.exposure).toBeLessThanOrEqual(50_000);
    expect(sig.stopLoss).toBeLessThan(sig.entryRef);
    expect(sig.target1).toBeGreaterThan(sig.entryRef);
    expect(sig.target2).toBeGreaterThan(sig.target1);
    expect(sig.riskReward1).toBe(1.7);
    expect(sig.riskReward2).toBe(2.9);
  });

  it('leverage warning math: 1% adverse move on Rs 50,000 = Rs 500 = 5% of capital', () => {
    expect(50_000 * 0.01).toBe(500);
    expect((500 / 10_000) * 100).toBe(5);
    expect(50_000 * 0.02).toBe(1000);
    expect((1000 / 10_000) * 100).toBe(10);
  });
});
