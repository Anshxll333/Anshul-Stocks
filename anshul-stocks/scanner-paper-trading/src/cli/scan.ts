import { fetchQuotes } from '../data';
import { UNIVERSE } from '../universe';
import { runScan, formatSignal } from '../scanner';

async function main(): Promise<void> {
  console.log('Anshul Stocks — Intraday Scanner (paper only, no real trades)');
  console.log(`Universe: ${UNIVERSE.length} liquid NSE stocks | Capital Rs 10,000 | 5x leverage = Rs 50,000 exposure`);
  console.log('Data: Yahoo Finance, delayed ~15 min. If Yahoo fails, sample data is used and labelled.');
  console.log('---');
  const { quotes, source, note } = await fetchQuotes(UNIVERSE);
  console.log(`Data source: ${source} — ${note}`);
  const result = runScan(quotes, source, note);
  console.log(`Scanned: ${result.scanned} | Shortlisted movers: ${result.shortlisted} | Signals: ${result.signals.length}`);
  console.log('---');
  if (result.signals.length === 0) {
    console.log('NO TRADE today — koi stock saare 7 agent checks pass nahi kar raha.');
    console.log('Ye bhi ek answer hai. Zabardasti trade mat lo.');
  } else {
    for (const s of result.signals) console.log(formatSignal(s) + '\n');
  }
  if (result.rejected.length > 0) {
    console.log('Rejected (shortlisted but ek ya zyada checks fail):');
    for (const r of result.rejected.slice(0, 10)) {
      console.log(`  ${r.symbol} — ${r.failedStages.join(', ')}: ${r.reasons.join(' | ')}`);
    }
  }
  console.log('---');
  console.log('Leverage warning: 1% adverse move on Rs 50,000 = Rs 500 loss (5% of capital); 2% = Rs 1,000 (10%).');
  console.log('Ye scanner sirf signal deta hai — khud buy/sell nahi karta, aur profit ki guarantee nahi deta.');
}

main().catch((e) => {
  console.error('Scan failed:', e instanceof Error ? e.message : e);
  process.exit(1);
});
