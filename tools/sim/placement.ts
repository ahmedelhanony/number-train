/** tools/heavy.sh npx tsx tools/sim/placement.ts : the acceptance numbers of "محاكاة اختبار المرحلة". */
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeRng } from '../../src/engine/rng';
import { speedGroup, speedMedians } from '../../src/placement';
import { CASES, simulate } from './model';

const RUNS = Number(process.argv[2] ?? 400_000);
const lines = [`Placement simulation: ${RUNS} children per case, the app's own startGate, newPlacement, nextGate, scoreGate.`, '',
  'start          slip  exact%  within1%  needs  avg q  max q  limit  result'];
let failed = 0;
CASES.forEach((c, i) => {
  const r = simulate(c, RUNS, i + 1), ok = r.within1 >= r.needs && r.max <= r.limit;
  if (!ok) failed++;
  lines.push(`${r.name.padEnd(22)} ${r.slip.toFixed(2)}  ${r.exact.toFixed(1).padStart(5)}  ${r.within1.toFixed(1).padStart(7)}  ${String(r.needs).padStart(5)}  ${r.average.toFixed(1).padStart(5)}  ${String(r.max).padStart(5)}  ${String(r.limit).padStart(5)}  ${ok ? 'pass' : 'FAIL'}`);
});
lines.push('', 'Speed check: four answers per group, log-normal times around the true median (sigma 0.35).', 'true s   slow%  middle%  fast%');
const rng = makeRng(99), normal = () => Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
for (const t of [1.5, 2.5, 3, 4, 5, 6, 7, 9, 12]) {
  const n = { slow: 0, middle: 0, fast: 0 }, runs = RUNS / 4;
  for (let i = 0; i < runs; i++) n[speedGroup(speedMedians([0, 1, 2, 3].map(() => ({ group: 'to10' as const, ms: 1000 * t * Math.exp(0.35 * normal()) }))).to10)!]++;
  lines.push(`${String(t).padEnd(6)}  ${((100 * n.slow) / runs).toFixed(1).padStart(5)}  ${((100 * n.middle) / runs).toFixed(1).padStart(7)}  ${((100 * n.fast) / runs).toFixed(1).padStart(5)}`);
}
lines.push('', failed ? `${failed} case(s) FAILED` : 'all cases pass');
mkdirSync('evidence/sim', { recursive: true });
writeFileSync('evidence/sim/placement.txt', lines.join('\n') + '\n');
console.log(lines.join('\n'));
if (failed) process.exitCode = 1;
