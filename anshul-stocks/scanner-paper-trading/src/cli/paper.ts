import { loadLedger, saveLedger, openPaperPosition, tickLedger, dailySummary, formatSummary } from '../paper-ledger';

/**
 * Paper-trading CLI.
 *   npm run paper -- open SYMBOL QTY ENTRY SL T1 T2 [HH:MM]
 *   npm run paper -- tick SYMBOL PRICE [HH:MM]
 *   npm run paper -- summary [YYYY-MM-DD]
 *   npm run paper -- reset
 * Paper money only. Never touches a broker.
 */
function usage(): void {
  console.log('Usage:');
  console.log('  npm run paper -- open SYMBOL QTY ENTRY SL T1 T2 [HH:MM]   (e.g. open SAIL 320 152.50 147.50 157 161 09:45)');
  console.log('  npm run paper -- tick SYMBOL PRICE [HH:MM]                (e.g. tick SAIL 155.62 14:08)');
  console.log('  npm run paper -- summary [YYYY-MM-DD]');
  console.log('  npm run paper -- reset');
}

function main(): void {
  const [, , cmd, ...args] = process.argv;
  const ledger = loadLedger();
  if (cmd === 'open') {
    const [symbol, qtyS, entryS, slS, t1S, t2S, time = '09:30'] = args;
    if (!symbol || !qtyS || !entryS || !slS || !t1S || !t2S) return usage();
    try {
      const pos = openPaperPosition(ledger, {
        symbol: symbol.toUpperCase(),
        qty: Number(qtyS),
        entry: Number(entryS),
        entryTime: time,
        stopLoss: Number(slS),
        target1: Number(t1S),
        target2: Number(t2S),
      });
      saveLedger(ledger);
      console.log(`Paper position opened: ${pos.symbol} ${pos.qty} shares @ Rs ${pos.entry} | SL Rs ${pos.stopLoss} | T1 Rs ${pos.target1} | T2 Rs ${pos.target2}`);
      console.log(`Max loss if SL hits: Rs ${(pos.qty * (pos.entry - pos.stopLoss)).toLocaleString('en-IN')}`);
    } catch (e) {
      console.error('Cannot open:', e instanceof Error ? e.message : e);
    }
    return;
  }
  if (cmd === 'tick') {
    const [symbol, priceS, time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })] = args;
    if (!symbol || !priceS) return usage();
    console.log(tickLedger(ledger, symbol.toUpperCase(), Number(priceS), time));
    saveLedger(ledger);
    return;
  }
  if (cmd === 'summary') {
    const date = args[0] ?? new Date().toISOString().slice(0, 10);
    console.log(formatSummary(dailySummary(ledger, date)));
    if (ledger.trades.length > 0) {
      console.log('All paper trades:');
      for (const t of ledger.trades) console.log(`  ${t.date} ${t.symbol} ${t.qty} @ ${t.entry} -> ${t.exit} (${t.exitReason}) P&L Rs ${t.pnl}`);
    }
    if (ledger.openPositions.length > 0) {
      console.log('Open paper positions:');
      for (const p of ledger.openPositions) console.log(`  ${p.symbol} ${p.qty} @ ${p.entry} | SL ${p.stopLoss} | T1 ${p.target1} | status ${p.status}`);
    }
    return;
  }
  if (cmd === 'reset') {
    saveLedger({ capital: 10_000, trades: [], openPositions: [] });
    console.log('Paper ledger reset to Rs 10,000 virtual cash.');
    return;
  }
  usage();
}

main();
