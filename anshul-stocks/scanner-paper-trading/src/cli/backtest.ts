import { BACKTEST_CASES } from '../backtest-data';
import { sizePosition } from '../agents/commander';
import { PaperPosition } from '../types';
import { applyGuardAction } from '../agents/risk-guard';

/**
 * Dry-run replay of the 9-10 Dec 2026 morning setups.
 * Paper money only. Uses the briefing entry/SL/targets and a simplified
 * intraday price path (reported highs/lows + hourly checks) — not tick data.
 */
function main(): void {
  console.log('Anshul Stocks — Backtest / dry-run (paper only, NOT real trades)');
  console.log('Capital Rs 10,000 | 5x leverage = Rs 50,000 exposure | Exit by 3:15 PM');
  console.log('---');
  let totalPnl = 0;
  let wins = 0;
  for (const c of BACKTEST_CASES) {
    const { qty, exposure, margin, maxLoss } = sizePosition(c.entryRef, c.stopLoss);
    let pos: PaperPosition = {
      id: `BT-${c.symbol}-${c.date}`,
      symbol: c.symbol,
      qty,
      entry: c.entryRef,
      entryTime: '09:30',
      stopLoss: c.stopLoss,
      target1: c.target1,
      target2: c.target2,
      status: 'OPEN',
      bookedQty: 0,
    };
    let bookedPnl = 0;
    let finalAction = 'HOLD to 15:15';
    for (const [time, price] of c.path) {
      const { pos: next, action } = applyGuardAction(pos, price, time);
      pos = next;
      if (action.action === 'BOOK_T1') bookedPnl += action.exitQty * (action.exitPrice - c.entryRef);
      if (action.action !== 'HOLD' && action.action !== 'BOOK_T1') {
        finalAction = `${action.action} @ Rs ${action.exitPrice} (${time})`;
        break;
      }
    }
    if (pos.status === 'OPEN' || pos.status === 'CLOSED_T1_BOOKED') {
      // 15:15 time exit at the last path price.
      const lastPrice = c.path[c.path.length - 1][1];
      const remaining = pos.qty - pos.bookedQty;
      const pnl = bookedPnl + remaining * (lastPrice - c.entryRef);
      pos.pnl = pnl;
      finalAction = `TIME EXIT @ Rs ${lastPrice} (15:15)`;
      const pnlRounded = Math.round(pnl * 100) / 100;
      totalPnl += pnlRounded;
      if (pnlRounded > 0) wins++;
      console.log(`${c.symbol} (${c.date}) — qty ${qty} | exposure Rs ${exposure.toLocaleString('en-IN')} | margin ~Rs ${Math.round(margin).toLocaleString('en-IN')} | max loss Rs ${maxLoss.toLocaleString('en-IN')}`);
      console.log(`  Entry Rs ${c.entryRef} | SL Rs ${c.stopLoss} | T1 Rs ${c.target1} | T2 Rs ${c.target2}`);
      console.log(`  ${c.note}`);
      console.log(`  Result: ${finalAction} — paper P&L Rs ${pnlRounded.toLocaleString('en-IN')} (${((pnlRounded / 10_000) * 100).toFixed(2)}% of capital)`);
      console.log('');
      continue;
    }
    const pnlRounded = Math.round((pos.pnl ?? 0) * 100) / 100;
    totalPnl += pnlRounded;
    if (pnlRounded > 0) wins++;
    console.log(`${c.symbol} (${c.date}) — qty ${qty} | exposure Rs ${exposure.toLocaleString('en-IN')} | margin ~Rs ${Math.round(margin).toLocaleString('en-IN')} | max loss Rs ${maxLoss.toLocaleString('en-IN')}`);
    console.log(`  Entry Rs ${c.entryRef} | SL Rs ${c.stopLoss} | T1 Rs ${c.target1} | T2 Rs ${c.target2}`);
    console.log(`  ${c.note}`);
    console.log(`  Result: ${finalAction} — paper P&L Rs ${pnlRounded.toLocaleString('en-IN')} (${((pnlRounded / 10_000) * 100).toFixed(2)}% of capital)`);
    console.log('');
  }
  console.log('---');
  console.log(`Backtest total (4 paper setups): Rs ${Math.round(totalPnl).toLocaleString('en-IN')} | Wins: ${wins}/4`);
  console.log('Note: 4 setups bahut chhota sample hai — isse strategy proven nahi hoti. 2-3 hafte paper trading se hi pata chalega.');
  console.log('Realistic Indian intraday moves are 0.5-2% per trade — 139x yahan possible nahi hai.');
}

main();
