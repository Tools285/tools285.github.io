// Oracle of Runes: rules and puzzles. No DOM or 3D here, so check.js can replay every solution in Node.
// Map:  # wall   . empty   o stone   < > Marcus and the way he faces   D doorway
// Moves:  L R walk   U climb one block   D lift the stone in front, or put it down
const PUZZLES = [
  {
    map: `..##########..
          .###......###.
          ###........###
          ##..........##
          #............#
          #............#
          #............#
          #............#
          #...........D#
          #.........####
          #.>...o...####
          ##############`,
    solution: 'RRRDRRRDUURR',
  },
  { // the puzzle in the original game's screenshot
    map: `..##########..
          .#####..#####.
          #####....#####
          ####..oo.<####
          ###...########
          #............D
          #ooo.........#
          #####........#
          #............#
          #o.........o.#
          #o...o.....o.#
          ##############`,
    solution: 'LDLURDLDLDRDLDLUDRDLULDRRDLULLDRRRRDLDRRRDLUDRRUDLLDRDLLUDRRDLDRUUUDLLLLLDLLLDUDRRDLDRUDLLLDRRURRRUUUDLLLLDRUUUDLLLLLDRRUUUDUU',
  },
  {
    map: `.############.
          ##..........##
          #............#
          #............#
          #............#
          #>...........D
          ##..........##
          ##.........###
          ###o......####
          ####o.....####
          ####o....#####
          ##############`,
    solution: 'RRRLDLRDRLDRRDLDRUDUUUUR',
  },
  {
    map: `.....####.....
          ...###..###...
          .###......###.
          ##..........##
          #............#
          #............#
          #.o..........#
          #.oo<........D
          #####.##.#####
          #####.##.#####
          #####.########
          ##############`,
    solution: 'UDRDLDLRDLDRRURDRURRRR',
  },
  {
    map: `.....####.....
          ....##..##....
          ...##....##...
          ..##......##..
          .##........##.
          ##..........##
          #............#
          #.......>....#
          D....##.oo...#
          #....##.o##..#
          #....##.o##..#
          ##############`,
    solution: 'RRLDLURDLDLDLRDRULDRUDLUULLLLDUU',
  },
  {
    map: `.############.
          ##..........##
          #............#
          #>...........#
          #####...######
          #............#
          #............D
          #............#
          #o...........#
          ###........###
          ###.......o###
          ##############`,
    solution: 'RRRRRRRRDLLLLLDUUDRRRRDLLDRRURRDLDRUUDUU',
  },
  {
    map: `..##########..
          .##........##.
          ##..........##
          #............#
          #............#
          #............#
          #............#
          #.....##.....#
          D.....##.....#
          #....####..o>#
          #...o####.ooo#
          ##############`,
    solution: 'LDLLRDLLRDRULDRUDLUDRDLDRDRLDUUUULLLLRDLDUU',
  },
  {
    map: `....######....
          ..###....###..
          .##........##.
          ##..........##
          #............#
          D............#
          #............#
          #>.........###
          ###........###
          ###.......o###
          ###....oo.o###
          ##############`,
    solution: 'RRRRRDLLDRRRDRDUDLLLLDRRRDLDRRDLLULUDRDLUUUDUU',
  },
  {
    map: `..##########..
          .##........##.
          ##..........##
          #............#
          #.....>......#
          #...######...#
          #...######...#
          D............#
          #...........o#
          #..........###
          #.......oo.###
          ##############`,
    solution: 'LLLRRRRDLDRRDRDUUDLLLLDRRDLLULLLLDRRDLDRRDLLUDUU',
  },
  {
    map: `......########
          ....###......#
          ...##........#
          ..##.........#
          .##..........#
          ##..........o#
          #..........###
          D........#####
          #.......<#####
          #......#######
          #oo....#######
          ##############`,
    solution: 'LLLLLDRRDLLLDRRRUUDUURUDLLLLLDRUDLLLLLDRRDLDRRDLLUDUU',
  },
  {
    map: `##############
          #............#
          #............#
          #............#
          #........#####
          #............#
          #>...........D
          #####........#
          #............#
          #.o........o.#
          #.o.....######
          ##############`,
    solution: 'RRRRRRURRDLLLLLLDUDRRRRURRDLLLLLLDRDLLDRRURUDLDRUURUDLDRUDUU',
  },
  {
    map: `..##########..
          ###........###
          #....>.......#
          #....####....#
          #....####....#
          D............#
          #...........o#
          #.......oo..o#
          ####....######
          ####....######
          ####....######
          ##############`,
    solution: 'RRRRRLDLRDUDLLUDRLDLDRRDLLLDRURRRDLLLLLLDRUDLDRDRULDRDLUUULDUU',
  },
];

function load(map) {
  const rows = map.trim().split(/\s+/), s = { rows, stones: [], held: -1, won: false };
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'o') s.stones.push({ x, y });
    if (c === 'D') s.door = { x, y };
    if (c === '<' || c === '>') s.man = { x, y, dir: c === '<' ? -1 : 1 };
  }));
  return s;
}

const isWall = (s, x, y) => (s.rows[y]?.[x] ?? '#') === '#';
const isDoor = (s, x, y) => s.door.x === x && s.door.y === y;
const stoneAt = (s, x, y) => s.stones.findIndex((b, i) => i !== s.held && b.x === x && b.y === y);
const isOpen = (s, x, y) => !isWall(s, x, y) && stoneAt(s, x, y) < 0;

// The stone Marcus could lift right now, or -1.
function liftable(s) {
  const { x, y, dir } = s.man;
  return s.held < 0 && isOpen(s, x, y - 1) && isOpen(s, x + dir, y - 1) ? stoneAt(s, x + dir, y) : -1;
}

// Returns the next state, or null when the move is not allowed. Never changes `s`.
function step(s, move) {
  const { x, y, dir } = s.man, carrying = s.held >= 0;
  const n = { ...s, man: { ...s.man }, stones: s.stones.map(b => ({ ...b })) };
  if (move === 'L' || move === 'R') {
    const d = move === 'L' ? -1 : 1;
    n.man.dir = d;
    if (isOpen(s, x + d, y) && (!carrying || isOpen(s, x + d, y - 1))) n.man.x += d;
    else if (d === dir) return null; // blocked and already facing that way
  } else if (move === 'U') {
    if (isOpen(s, x + dir, y)) return null;
    for (let h = 1; h <= (carrying ? 2 : 1); h++) // a stone overhead needs its own headroom
      if (!isOpen(s, x, y - h) || !isOpen(s, x + dir, y - h)) return null;
    n.man.x += dir;
    n.man.y--;
  } else if (carrying) {
    if (!isOpen(s, x + dir, y - 1) || isDoor(s, x + dir, y - 1)) return null;
    const b = n.stones[s.held];
    n.held = -1;
    b.x += dir;
    while (isOpen(s, b.x, b.y + 1) && !isDoor(s, b.x, b.y + 1)) b.y++; // stones never block the doorway
  } else {
    n.held = liftable(s);
    if (n.held < 0) return null;
  }
  while (isOpen(n, n.man.x, n.man.y + 1)) n.man.y++;
  if (n.held >= 0) Object.assign(n.stones[n.held], { x: n.man.x, y: n.man.y - 1 });
  n.won = isDoor(n, n.man.x, n.man.y);
  return n;
}

if (typeof module !== 'undefined') module.exports = { PUZZLES, load, step, liftable };
