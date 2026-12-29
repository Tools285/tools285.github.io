// Run with `node check.js`: replays every stored solution through the real rules.
const assert = require('node:assert');
const { PUZZLES, load, step, liftable } = require('./game.js');
const play = (s, moves) => [...moves].reduce((s, m, i) => step(s, m) ?? assert.fail(`move ${i + 1} (${m}) is not allowed`), s);

PUZZLES.forEach(({ map, solution }, i) => {
  const name = String.fromCharCode(65 + i), s = load(map);
  assert.equal(s.rows.length, 12, name);
  assert(s.rows.every(r => r.length === 14), name);
  for (const b of s.stones) assert('#o'.includes(s.rows[b.y + 1][b.x]), `${name}: a stone floats`);
  assert(!play(s, solution.slice(0, -1)).won, `${name}: solved before the last move`);
  assert(play(s, solution).won, `${name}: solution does not reach the doorway`);
});

// The rules that are easy to break. Row 0 is the ceiling.
const room = (...rows) => load(rows.join('\n'));
const at = s => [s.man.x, s.man.y];
assert.equal(step(room('#####', '#...#', '#>o.D', '#####'), 'R'), null, 'cannot walk through a stone');
assert.equal(step(room('#####', '#.o.#', '#>o.D', '#####'), 'U'), null, 'cannot climb two blocks');
assert.equal(liftable(room('#####', '#.o.#', '#>o.D', '#####')), -1, 'cannot lift from under another stone');
assert.equal(liftable(room('#####', '##..#', '#>o.D', '#####')), -1, 'cannot lift under a low ceiling');
assert.deepEqual(at(step(room('#####', '#>..#', '##..D', '##.##', '#####'), 'R')), [2, 3], 'falls to the floor');
const held = play(room('######', '#....#', '#>o..#', '##.#.D', '######'), 'D');
assert.deepEqual([held.held, held.stones[0]], [0, { x: 1, y: 1 }], 'the stone rides overhead');
assert.deepEqual(play(held, 'D').stones[0], { x: 2, y: 3 }, 'a dropped stone falls until something holds it');
const carry = (...above) => play(room(...above, '#>oo#', 'D####'), 'DR'); // lifts one stone, then stands facing the other
assert.equal(step(carry('#####', '#...#'), 'U'), null, 'climbing with a stone needs headroom');
assert(step(carry('#####', '#...#', '#...#'), 'U'), 'climbs with a stone when there is headroom');
assert.equal(step(play(room('#####', '#...#', '#>o.#', '#.#D#', '#####'), 'D'), 'D').stones[0].y, 2, 'stones stop above a doorway or floor');
console.log(`ok: ${PUZZLES.length} puzzles solved`);
