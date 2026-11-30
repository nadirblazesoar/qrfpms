// free signals: https://194-242-56-10.sslip.io/m/gh
import { call, addr, API, KEY_URL, MemecoinApiError } from './lib/client.js';
import { usd, pct, num, short, ago, yes, table } from './lib/format.js';
export { API, KEY_URL, MemecoinApiError };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const USAGE = 'Usage: memecoin-scanner [--interval 15] [--max-top10 30] [--once] [--json] [--only-clean | --only-risky]';

/** Red flags in an audit answer. Empty list = nothing obviously wrong. */
export function judge(a, { maxTop10 = 30 } = {}) {
  const flags = [];
  if (a.mint_authority_disabled === false) flags.push('dev can mint more');
  if (a.freeze_authority_disabled === false) flags.push('dev can freeze holders');
  if (a.top10_pct != null && a.top10_pct > maxTop10) flags.push('top 10 hold ' + num(a.top10_pct) + '%');
  if (a.creator_launches >= 5 && !a.creator_graduations) flags.push('dev launched ' + a.creator_launches + ' coins, none graduated');
  if (a.suspicious) flags.push('marked suspicious');
  for (const f of a.red_flags || []) flags.push(typeof f === 'string' ? f : f.fact || JSON.stringify(f));
  return flags;
}

/** One scan pass: new launches since the seen set, each audited. */
export async function scanOnce(seen = new Set(), opts = {}) {
  const { launches = [] } = await call('/v1/memecoin/launches', { query: { limit: 20 } });
  const fresh = launches.filter((t) => !seen.has(t.mint));
  const out = [];
  for (const t of fresh) {
    seen.add(t.mint);
    const a = await call('/v1/memecoin/token/' + addr(t.mint, 'mint') + '/audit');
    out.push({ coin: t, audit: a, flags: judge(a, opts) });
  }
  return out;
}

export const line = (r) => (r.flags.length ? 'RISKY ' : 'ok    ') + (r.coin.symbol || '?').padEnd(10) + ' ' + usd(r.coin.market_cap_usd).padStart(8) + '  ' + r.coin.mint + (r.flags.length ? '  <- ' + r.flags.join('; ') : '');

/** Keep only clean (no flags) or only risky (has flags) rows. Passing both is an error. */
export function filterRows(rows, args = {}) {
  if (args['only-clean'] && args['only-risky']) throw new Error('--only-clean and --only-risky cannot be used together');
  if (args['only-clean']) return rows.filter((r) => r.flags.length === 0);
  if (args['only-risky']) return rows.filter((r) => r.flags.length > 0);
  return rows;
}

export async function run(args) {
  filterRows([], args);
  const opts = { maxTop10: Number(args['max-top10']) || 30 };
  const seen = new Set();
  for (;;) {
    const rows = await scanOnce(seen, opts);
    for (const r of filterRows(rows, args)) console.log(args.json ? JSON.stringify(r) : line(r));
    if (args.once) return null;
    await sleep((Number(args.interval) || 15) * 1000);
  }
}
