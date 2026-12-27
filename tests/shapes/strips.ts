/** Movements as five frames side by side.  npx tsx tests/shapes/strips.ts out.png "ride,trade" ar-arab [scale] */
import { between } from '../../src/shapes';
import { MOVES } from './moves';
import { ctxOf, sheet } from './sheet';

const [, , file = '/tmp/shapes/strips.png', names = 'ride', variant = 'ar-arab', k = '0.62'] = process.argv;
sheet(file, names.split(',').flatMap((n) => [0, 0.3, 0.5, 0.75, 1].map((p) => ({ name: `${n} ${p}`, out: between(...MOVES[n]!, ctxOf(variant), p) }))), 5, Number(k));
