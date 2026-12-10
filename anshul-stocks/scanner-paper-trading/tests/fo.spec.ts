import { FO_ENABLED } from '../src/fo/types';
import { atmStrike, foMaxLoss, foPnl, lotValue, moneyness, nearAtmChain, SAMPLE_NIFTY_CHAIN } from '../src/fo/option-chain';
import { closeFoPaperTrade, currentFoConfig, openFoPaperTrade, validateFoConfig } from '../src/fo/paper-fo';

describe('F&O stub — disabled by default, paper-only', () => {
  it('is disabled by default', () => {
    expect(FO_ENABLED).toBe(false);
  });

  it('refuses to open a paper F&O trade while disabled', () => {
    expect(() =>
      openFoPaperTrade({
        date: '2026-12-10', underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17',
        strike: 25900, type: 'CE', lots: 1, lotSize: 25, entryPremium: 92.3,
        stopLossPremium: 60, targetPremium: 140,
      }),
    ).toThrow(/DISABLED/);
  });

  it('validateFoConfig lists every still-open spec question', () => {
    const missing = validateFoConfig(currentFoConfig());
    expect(missing.length).toBeGreaterThanOrEqual(8);
    expect(missing.join(' ')).toMatch(/underlyings|expiryRule|entryRule|exitRule|maxLossPerTradeRs|maxLotsPerTrade|hedging|tradingWindow/);
  });

  it('lot value: 1 NIFTY lot (25) at Rs 92.30 premium = Rs 2,307.50', () => {
    expect(lotValue(25, 92.3)).toBeCloseTo(2307.5, 2);
  });

  it('max loss: 1 lot, entry 92.30, SL 60.00 = 25 x 32.30 = Rs 807.50', () => {
    expect(foMaxLoss(1, 25, 92.3, 60)).toBeCloseTo(807.5, 2);
  });

  it('max loss rejects SL premium at/above entry', () => {
    expect(() => foMaxLoss(1, 25, 92.3, 92.3)).toThrow();
  });

  it('P&L: 2 lots bought at 92.30, exited at 140 = 2 x 25 x 47.70 = Rs 2,385', () => {
    const closed = closeFoPaperTrade(
      { id: 'T', date: '2026-12-10', underlying: 'NIFTY', symbol: 'NIFTY', expiry: '2026-12-17', strike: 25900, type: 'CE', lots: 2, lotSize: 25, entryPremium: 92.3, stopLossPremium: 60, targetPremium: 140, status: 'OPEN' },
      140, 'TARGET',
    );
    expect(closed.pnl).toBeCloseTo(2385, 2);
    expect(closed.status).toBe('CLOSED_TARGET');
    expect(foPnl(closed)).toBeCloseTo(2385, 2);
  });

  it('ATM strike: spot 25,900 with step 50 = 25,900', () => {
    expect(atmStrike(25900, 50)).toBe(25900);
    expect(atmStrike(25924, 50)).toBe(25900);
  });

  it('moneyness: 25900 CE at spot 25900 is ATM, 25800 CE is ITM, 26000 CE is OTM', () => {
    expect(moneyness(SAMPLE_NIFTY_CHAIN[1])).toBe('ATM');
    expect(moneyness(SAMPLE_NIFTY_CHAIN[0])).toBe('ITM');
    expect(moneyness(SAMPLE_NIFTY_CHAIN[2])).toBe('OTM');
  });

  it('near-ATM filter keeps strikes within range', () => {
    const near = nearAtmChain(SAMPLE_NIFTY_CHAIN, 25900, 50, 1);
    expect(near.every((c) => Math.abs(c.strike - 25900) <= 50)).toBe(true);
    expect(near.length).toBeGreaterThan(0);
  });
});
