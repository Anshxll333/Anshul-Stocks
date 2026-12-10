# Scanner + Paper-Trading Agent — Anshul Stocks (Prototype)

A standalone scanner + paper-trading agent for **Indian intraday trading only**.
It mirrors the 7-agent pump.fun bot Anshul saw on X, adapted to NSE/BSE —
but with honest Indian-market maths instead of memecoin maths.

**Paper money only. No real trades. No broker connection. No auto-trading.**

## What it does

- **Scans a liquid NSE universe** (~60 large/mid-cap names in `src/universe.ts`)
  for volume + price movers, every run.
- **Runs 7 agent stages** (`src/agents/`):
  1. **Scout** — shortlists movers (volume spike, day move, news keywords).
  2. **Trap Detector** — rejects penny stocks (< Rs 25), illiquid names,
     ASM Stage-2+ / GSM stocks (no intraday leverage there — e.g. HFCL),
     and circuit-hit stocks. First question: *can you get out?*
  3. **Concentration Check** — rejects promoter holding > 75%, free float
     < 10%, delivery < 20% (pure churn).
  4. **Whale Detector** — needs a bulk/block deal or a delivery spike
     (delivery ≥ 35% with volume ≥ 1.5x).
  5. **Momentum Detector** — needs volume ≥ 1.5x 10-day average, price
     above VWAP + 20 DEMA, RSI < 75, and a break above the R1 pivot.
  6. **Commander** — emits a signal **only if all four gates pass**.
     Sizes quantity for exactly **Rs 50,000 exposure** on
     **Rs 10,000 capital at 5x leverage** (margin ~Rs 10,000), with
     entry range, Target 1 / Target 2, stop-loss, max loss in ₹ and
     risk:reward (≈1.7:1 / 2.9:1). Max 2 signals a day, 1 is BEST SETUP.
  7. **Risk Guard** — paper-position monitor: books 50% at T1 and trails
     the SL to cost, hard exit at SL, hard exit at **3:15 PM IST**.
- **Paper-trading ledger** (`src/paper-ledger.ts`, `data/paper-ledger.json`):
  virtual Rs 10,000 cash, one trade at a time at full leverage, every
  entry/exit recorded with time, reason and P&L, plus a daily summary
  (trades / wins / win rate / total P&L).
- **Backtest / dry-run** (`npm run backtest`): replays the 9–10 Dec 2026
  morning setups (Titan, Trident, SAIL, Coal India) through the Risk Guard
  on simplified intraday paths. Paper results only.

## What it does NOT do

- **No 139x.** Indian stocks move 0.5–2% on a normal intraday trade;
  circuits cap moves at 5%/10%/20%. A good day on Rs 50,000 exposure is
  roughly Rs 300–1,000 profit. A bad day can lose the same.
- **No guaranteed profit.** A signal passing all filters can still hit its
  stop-loss. The scanner improves discipline and speed; it cannot predict
  the market.
- **No real money, no broker, no auto-trading.** It only prints signals
  and records paper trades. It never places an order.

## Leverage warning

5x leverage magnifies loss as well as profit. On Rs 50,000 exposure:
**1% adverse move = Rs 500 loss = 5% of capital; 2% = Rs 1,000 = 10%.**
Keep the stop-loss tight and the size exactly as printed. Only 1 trade
at a time at full leverage. Exit everything by 3:15 PM.

## SEBI / algo-trading note

Real auto-trading in India needs a broker API (e.g. Zerodha Kite Connect,
Groww/Upstox API) **and** broker algo registration under SEBI's algo-trading
framework — retail algos must go through the broker, with an algo ID.
This prototype deliberately does **not** do that: it is a scanner + paper
ledger. Before any real-money use you still need: a broker API key,
live (paid) market data, SEBI/broker algo approval, and 2–3 weeks of
paper-trading results.

## Data

Free / delayed only — no paid keys, no secrets.

- Primary: **Yahoo Finance v8 chart API** (`query2`, `.NS` symbols — the
  same source the main backend's `YahooFinanceProvider` uses). Delayed
  ~15 min and rate-limited; on failure the scanner falls back to the
  bundled sample quotes in `src/sample-data.ts` and **labels the run
  SAMPLE** — it never pretends sample data is live.
- Limitation to know: free Yahoo data has no delivery %, promoter
  holding or ASM flags, so live scans use neutral defaults (45% delivery,
  50% promoter) for those gates and say so in the output. For live use,
  wire those fields from a fundamentals source (the main backend's
  providers in `backend/src/providers`) — see "Next steps" below.

## How to run

```bash
cd scanner-paper-trading
npm install
npm run scan      # live/delayed scan of the liquid universe
npm run backtest  # replay Titan / Trident / SAIL / Coal India (9-10 Dec)
npm run paper -- summary            # paper ledger + daily summary
npm run paper -- open SAIL 327 152.50 147.50 157 161 09:45
npm run paper -- tick SAIL 155.62 14:08
npm test          # unit tests (sizing, filters, risk guard)
npm run build     # TypeScript build to dist/
```

### Run it in VS Code on a Mac

1. Open the `anshul-stocks` folder in VS Code.
2. Open a terminal in VS Code (Terminal → New Terminal).
3. `cd scanner-paper-trading && npm install`
4. `npm run scan` — first run may take ~30–60 seconds (Yahoo fetches
   ~60 symbols in batches of 10). If Yahoo is blocked, it falls back to
   sample data and says so.
5. `npm run backtest` to see the 9–10 Dec replays.
6. Use `npm run paper -- ...` during market hours to log a paper trade
   and tick it each hour — it exits automatically at SL / T2 / 3:15 PM.

## Entry windows (same as Anshul's rules)

- Best entry: **9:30–11:00 AM IST**. Avoid the 9:15–9:30 opening burst.
- Avoid fresh entries **11:30 AM–1:30 PM** (midday chop).
- Second chance: **2:30–3:15 PM**. Exit all positions by **3:15 PM**.
- Strict stop-loss, no averaging down, one trade at a time.

## Next steps before real-money use

1. Paper-trade 2–3 weeks and check the win rate / P&L honestly.
2. Wire real delivery %, promoter holding and ASM/GSM flags (backend
   providers or NSE/BSE data) instead of the neutral defaults.
3. Get live data (broker websocket / paid API) — delayed Yahoo data is
   too slow for sub-minute entries.
4. Broker API + SEBI/broker algo registration if auto-trading is wanted.
5. Optional wiring into the main app: the main backend/frontend are
   untouched by this prototype. If Anshul wants it inside Anshul Stocks
   later, expose `runScan()` as a NestJS service endpoint — do not copy
   broker credentials into this folder.

## Futures & Options (F&O) — STUB ONLY, disabled by default

Anshul asked on 10 Dec 2026 (15:08 IST) for F&O to be added too, and
said he will explain in detail later what to do in F&O. See `src/fo/`.

**Built:** option-chain data model (`OptionContract`: NIFTY/BANKNIFTY,
expiry, strike, CE/PE, lot size, premium, IV, OI), paper-trade ledger
fields (`FoPaperTrade`: underlying, expiry, strike, type, lots, premium,
SL/target in premium terms), pure helpers (lot value, premium-based max
loss / P&L, moneyness, ATM strike, near-ATM filter), and a sample NIFTY
chain for shape-testing. `FO_ENABLED` is `false` and opening a paper
F&O trade throws while it is false.

**NOT built:** no F&O entry/exit rule, no expiry choice, no lot sizing,
no max-loss rule, no hedging rule, no live option-chain feed, no F&O
scanner stage, no F&O backtest. Nothing here trades F&O — not even on
paper — until Anshul gives the spec.

### Open questions for Anshul (F&O) — do not guess these

1. Which underlyings — NIFTY only, or BANKNIFTY / SENSEX / stock options too?
2. Which expiry — weekly, monthly, or 0DTE / expiry-day trading?
3. What is the entry rule — breakout, PCR, OI change, IV, premium breakout?
4. What is the exit rule — SL as % of premium, target as % of premium, time exit?
5. Max loss per trade in Rs, and max lots per trade?
6. Hedging — hedge every trade, or naked buying/selling?
7. Trading window — which days/times, and is expiry-day trading allowed?
8. Buy or sell options — buying only, or also option selling / spreads?


## Files

```
scanner-paper-trading/
  README.md
  package.json / tsconfig.json
  src/
    types.ts            capital / exposure / signal / position types
    universe.ts         ~60 liquid NSE names
    data.ts             Yahoo Finance fetch + sample fallback
    sample-data.ts      bundled sample quotes (labelled SAMPLE)
    scanner.ts          pipeline: Scout -> Commander, max 2 signals
    backtest-data.ts    Titan / Trident / SAIL / Coal India replays
    paper-ledger.ts     virtual Rs 10,000 ledger (JSON file)
    agents/
      scout.ts  trap-detector.ts  concentration.ts  whale.ts
      momentum.ts  commander.ts  risk-guard.ts
    cli/
      scan.ts  backtest.ts  paper.ts
    fo/               F&O stub (disabled, paper-only) — types, option-chain, paper-fo
  tests/                sizing, filters, risk-guard specs
  data/                 paper-ledger.json (created on first paper trade)
```
