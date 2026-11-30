import { test, assert, calls, reset, fx } from './harness.js';
import { judge, scanOnce, line, filterRows, run } from '../index.js';

test('clean audit has no flags', () => { assert.deepEqual(judge(fx.audit), []); });
test('flags authorities, concentration and serial devs', () => { const f = judge({ mint_authority_disabled: false, freeze_authority_disabled: false, top10_pct: 60, creator_launches: 9, creator_graduations: 0 }); assert.equal(f.length, 4); });
test('scan audits each new launch once', async () => { reset(); const seen = new Set(); const a = await scanOnce(seen); assert.equal(a.length, fx.launches.launches.length); assert.ok(line(a[0]).includes(a[0].coin.mint)); reset(); const b = await scanOnce(seen); assert.equal(b.length, 0); assert.equal(calls.length, 1); });
const rows = [{ coin: { mint: 'a' }, flags: [] }, { coin: { mint: 'b' }, flags: ['x'] }];
test('--only-clean keeps only rows without flags', () => { assert.deepEqual(filterRows(rows, { 'only-clean': true }).map((r) => r.coin.mint), ['a']); });
test('--only-risky keeps only rows with flags', () => { assert.deepEqual(filterRows(rows, { 'only-risky': true }).map((r) => r.coin.mint), ['b']); });
test('no filter keeps every row', () => { assert.equal(filterRows(rows, {}).length, 2); });
test('both filters together throw', async () => {
  assert.throws(() => filterRows(rows, { 'only-clean': true, 'only-risky': true }), /cannot be used together/);
  await assert.rejects(run({ once: true, 'only-clean': true, 'only-risky': true }), /cannot be used together/);
});
test('run --once --only-risky prints only risky launches', async () => {
  reset();
  const out = []; const orig = console.log; console.log = (s) => out.push(s);
  try { await run({ once: true, 'only-risky': true }); } finally { console.log = orig; }
  assert.ok(out.every((l) => l.startsWith('RISKY')));
});
