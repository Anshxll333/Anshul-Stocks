/**
 * Shared types for the scanner / paper-trading prototype.
 * All money is in INR. Capital: Rs 10,000, 5x leverage = Rs 50,000 exposure.
 */
export const CAPITAL = 10_000;
export const LEVERAGE = 5;
export const EXPOSURE = CAPITAL * LEVERAGE; // Rs 50,000
export const EXIT_TIME = '15:15'; // exit all paper positions by 3:15 PM IST

export interface Quote {
  symbol: string;
  name: string;
  sector: string;
  /** Last traded / close price */
  cmp: number;
  prevClose: number;
  open: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  /** 10-day average daily volume */
  avgVolume10d: number;
  /** Volume-weighted average price (approx from OHLC if live VWAP unavailable) */
  vwap: number;
  /** 20-day exponential moving average (approx) */
  dema20: number;
  rsi: number;
  /** % of traded volume that was delivery (proxy for real buying, not intraday churn) */
  deliveryPct: number;
  promoterHoldingPct: number;
  /** % of shares available to trade freely */
  freeFloatPct: number;
  /** ASM stage 0 = none, 1-3 = staged (3 = 100% margin, no intraday leverage) */
  asmStage: number;
  gsm: boolean;
  /** Hit an upper/lower circuit today */
  circuitHit: boolean;
  /** Any bulk/block deal reported today */
  bulkDeal: boolean;
  newsKeywords: string[];
  /** Where the numbers came from: 'yahoo-delayed' | 'sample' */
  dataSource: 'yahoo-delayed' | 'sample';
}

export interface StageResult {
  stage: string;
  passed: boolean;
  reasons: string[];
}

export interface Signal {
  symbol: string;
  name: string;
  entryLow: number;
  entryHigh: number;
  entryRef: number;
  qty: number;
  exposure: number;
  margin: number;
  target1: number;
  target2: number;
  stopLoss: number;
  maxLoss: number;
  reward1: number;
  reward2: number;
  riskReward1: number;
  riskReward2: number;
  isBestSetup: boolean;
  volumeRatio: number;
  reasons: string[];
}

export type PositionStatus = 'OPEN' | 'CLOSED_SL' | 'CLOSED_T1_BOOKED' | 'CLOSED_T2' | 'CLOSED_TIME_EXIT' | 'CLOSED_MANUAL';

export interface PaperPosition {
  id: string;
  symbol: string;
  qty: number;
  entry: number;
  entryTime: string;
  stopLoss: number;
  target1: number;
  target2: number;
  status: PositionStatus;
  bookedQty: number; // qty already booked at T1 (50%)
  bookedPnl?: number; // realised P&L from the T1 partial booking, at the actual book price
  exitPrice?: number;
  exitTime?: string;
  exitReason?: string;
  pnl?: number;
}

export interface PaperTrade {
  id: string;
  date: string;
  symbol: string;
  qty: number;
  entry: number;
  exit: number;
  exitReason: string;
  pnl: number;
  returnPctOnCapital: number;
}

export interface DailySummary {
  date: string;
  trades: number;
  wins: number;
  losses: number;
  winRatePct: number;
  totalPnl: number;
  capital: number;
  capitalAfter: number;
}
