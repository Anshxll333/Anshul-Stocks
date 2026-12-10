# F&O Module — STUB ONLY (disabled by default, paper-only)

Anshul asked on 10 Dec 2026 (15:08 IST) for Futures & Options to be added
to this scanner / paper-trading agent too, and said he will explain in
detail later what to do in F&O.

**This folder is a stub. Nothing here trades F&O — not even on paper —
until Anshul gives the spec.** `FO_ENABLED` is `false` and
`openFoPaperTrade()` throws while it is false.

## What is built

- `types.ts` — data model: `OptionContract` (underlying, expiry, strike,
  CE/PE, lot size, premium, IV, OI), `FoPaperTrade` (underlying, expiry,
  strike, type, lots, premium, SL/target in premium terms), and
  `FoConfig` — every spec field Anshul still has to give.
- `option-chain.ts` — pure helpers: lot value, premium-based max loss
  and P&L, moneyness (ITM/ATM/OTM), ATM strike, near-ATM chain filter,
  plus a small SAMPLE NIFTY chain for shape-testing only.
- `paper-fo.ts` — paper F&O ledger helpers + `validateFoConfig()`,
  which lists exactly which spec fields are still missing.

## What is NOT built (needs Anshul)

See "Open questions" in the main README. In short: no entry rule, no
exit rule, no expiry choice, no lot sizing, no max-loss rule, no hedging
rule, no live option-chain feed, no F&O scanner stage, no F&O backtest.
Do not guess any of these.

## How it will plug in (once he explains)

1. Fill in `FoConfig` from his answers (underlyings, expiry, entry,
   exit, max loss, max lots, hedging, trading window).
2. Add a live option-chain source (broker API — NSE option chain is
   not reliably available from free Yahoo data).
3. Add an F&O scanner stage next to the equity stages, reusing the
   Commander / Risk Guard shapes with premium-based SL/target.
4. Backtest on past expiries in paper mode first — same as the equity
   backtest — before any real-money thought. SEBI/broker algo approval
   still applies for auto-trading.
