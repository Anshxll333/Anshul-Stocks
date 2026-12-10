import { Quote } from '../src/types';
import { trapCheck } from '../src/agents/trap-detector';
import { concentrationCheck } from '../src/agents/concentration';
import { whaleCheck } from '../src/agents/whale';
import { momentumCheck } from '../src/agents/momentum';
import { commanderCheck } from '../src/agents/commander';

function quote(over: Partial<Quote> = {}): Quote {
  return {
    symbol: 'TEST', name: 'Test Ltd', sector: 'Test', cmp: 500, prevClose: 490,
    open: 492, dayHigh: 510, dayLow: 488, volume: 3_000_000, avgVolume10d: 1_500_000,
    vwap: 495, dema20: 480, rsi: 55, deliveryPct: 45, promoterHoldingPct: 50,
    freeFloatPct: 50, asmStage: 0, gsm: false, circuitHit: false, bulkDeal: true,
    newsKeywords: ['results'], dataSource: 'sample', ...over,
  };
}

describe('02 Trap Detector', () => {
  it('rejects penny stocks below Rs 25', () => {
    expect(trapCheck(quote({ cmp: 12 })).passed).toBe(false);
  });
  it('rejects ASM Stage-3 stocks like HFCL (no intraday leverage)', () => {
    expect(trapCheck(quote({ asmStage: 3 })).passed).toBe(false);
  });
  it('rejects circuit-hit and GSM stocks', () => {
    expect(trapCheck(quote({ circuitHit: true })).passed).toBe(false);
    expect(trapCheck(quote({ gsm: true })).passed).toBe(false);
  });
  it('rejects illiquid stocks with tiny 10-day average volume', () => {
    expect(trapCheck(quote({ avgVolume10d: 100_000 })).passed).toBe(false);
  });
  it('passes a normal liquid stock', () => {
    expect(trapCheck(quote()).passed).toBe(true);
  });
});

describe('03 Concentration Check', () => {
  it('rejects promoter holding above 75%', () => {
    expect(concentrationCheck(quote({ promoterHoldingPct: 80 })).passed).toBe(false);
  });
  it('rejects delivery below 20% (pure churn)', () => {
    expect(concentrationCheck(quote({ deliveryPct: 10 })).passed).toBe(false);
  });
  it('passes normal concentration', () => {
    expect(concentrationCheck(quote()).passed).toBe(true);
  });
});

describe('04 Whale Detector', () => {
  it('passes on a bulk deal', () => {
    expect(whaleCheck(quote({ bulkDeal: true, deliveryPct: 30 })).passed).toBe(true);
  });
  it('fails with no bulk deal and low delivery', () => {
    expect(whaleCheck(quote({ bulkDeal: false, deliveryPct: 25 })).passed).toBe(false);
  });
});

describe('05 Momentum Detector', () => {
  it('requires volume >= 1.5x 10-day average', () => {
    expect(momentumCheck(quote({ volume: 1_500_000 })).passed).toBe(false);
  });
  it('requires price above VWAP', () => {
    expect(momentumCheck(quote({ vwap: 510 })).passed).toBe(false);
  });
  it('rejects RSI >= 75 (overbought)', () => {
    expect(momentumCheck(quote({ rsi: 80 })).passed).toBe(false);
  });
  it('passes a clean breakout quote', () => {
    // R1 = 2*((510+488+490)/3) - 488 = 508.7; cmp 500 is below R1, so lift cmp.
    expect(momentumCheck(quote({ cmp: 512, dayHigh: 515 })).passed).toBe(true);
  });
});

describe('06 Commander — all gates must pass', () => {
  it('emits no signal when any gate fails (e.g. ASM stock)', () => {
    const { signal } = commanderCheck(quote({ asmStage: 3, cmp: 512, dayHigh: 515 }));
    expect(signal).toBeNull();
  });
  it('emits a signal when all gates pass, sized for Rs 50,000', () => {
    const { signal } = commanderCheck(quote({ cmp: 512, dayHigh: 515 }));
    expect(signal).not.toBeNull();
    expect(signal!.exposure).toBeLessThanOrEqual(50_000);
  });
});
