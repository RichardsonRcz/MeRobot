'use strict';

const colors = {
  blue:   ['海洋蓝', '#389aff', '#2056bd', '#a2e4ff'],
  mint:   ['薄荷绿', '#1dc697', '#07867b', '#97ffda'],
  orange: ['橘子橙', '#ff942f', '#c44c22', '#ffe193'],
  pink:   ['樱花粉', '#ff79aa', '#c33f78', '#ffd3ea'],
  purple: ['葡萄紫', '#9c7bf8', '#643ece', '#dfc2ff'],
  red:    ['珊瑚红', '#ff5c5c', '#b63044', '#ffb799']
};

const ink = '#172640';
const palette = {
  '#': ink, w: '#fff', f: '#fff9dc', s: '#bacce3', d: '#7690ad', n: '#253859',
  c: '#3cefff', r: '#ff5c58', e: '#bd354c', p: '#ff80ac', h: '#ffbed0',
  y: '#ffcd35', l: '#fff586', o: '#f68b24', g: '#63dc61', t: '#168961',
  b: '#489eff', a: '#7de0ff', u: '#355aba', m: '#20c6b4', v: '#a369df'
};

function pixelArt(lines, custom = {}) {
  const swatches = { ...palette, ...custom };
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(...lines.map(line => line.length));
  canvas.height = lines.length;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  lines.forEach((line, y) => {
    [...line].forEach((char, x) => {
      if (!swatches[char]) return;
      ctx.fillStyle = swatches[char];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

const head = [
  '............###............',
  '...........#wrr#...........',
  '...........#rre#...........',
  '............###............',
  '.............#.............',
  '.......#############.......',
  '.....##wwwwwwwwwwwww##.....',
  '....#wwwwwwwwwwwwwwwww#....',
  '...#wwws############sww#...',
  '..##ww##nnnnnnnnnnnn##w##..',
  '.#L#ws#nn#############s#L#.',
  '.#B#ws###wc######wc###s#B#.',
  '.#B#ws###cc######cc###s#B#.',
  '.#B#ws###cc######cc###s#B#.',
  '.#D#ws###cc######cc###s#D#.',
  '..##ss#nn##########nn#s##..',
  '...#sww##############ws#...',
  '....#sswwwwwwwwwwwwwss#....',
  '.....##dsssssssssssd##.....',
  '.......#############.......'
];

function robot(color, pose = 'stand') {
  const [ , B, D, L ] = colors[color];
  const lines = [...head];
  if (pose === 'blink') {
    for (let row = 11; row <= 13; row++) lines[row] = lines[row].replace(/[wc]/g, '#').replace('##s', '#ws');
  }
  if (pose === 'logo') return pixelArt(lines.map(line => line.slice(1,-1)), { B, D, L });
  lines.push(
    '.........#nnnnnnn#.........',
    '......####LLLLLLL####......',
    '.....#ww#BBBBBBBBB#ww#.....',
    '....#ws#BwwwwwwwwwB#sw#....',
    '....#ss#BswrrrrrwsB#ss#....',
    '....#BB#DsswrrrwssD#BB#....',
    '.....##.#DsswrwssD#.##.....',
    '.........#########.........',
    '........#BBBD#DBBB#........',
    '.......#LBBB#.#BBBL#.......',
    '.......######.######.......'
  );
  if (pose === 'step') {
    lines[27] = '........#BBBD######........';
    lines[28] = '.......#LBBB#.#DBBB#.......';
    lines[29] = '.......######.######.......';
    lines[30] = '';
  }
  return pixelArt(lines, {B, D, L});
}

const icons = {
  school: [
    '.......#.......',
    '......#r#......',
    '.....#rrr#.....',
    '....#rrrrr#....',
    '.####wwwww####.',
    '#rrr#w###w#rrr#',
    '#rrr#w#w#w#rrr#',
    '#####wwwww#####',
    '.#fwfwfwfwfwf#.',
    '.#bbfw###wfbb#.',
    '.#ffwf#b#fwff#.',
    '###############'
  ],
  cbd: [
    '........#.....',
    '......#####...',
    '.....#waaab#..',
    '.....#babaa#..',
    '.....#bwawb#..',
    '.#####babab#..',
    '#waab#bwawb#..',
    '#abbb#baba###.',
    '#wawb#bwa#wa#.',
    '#abbb#bab#ab#.',
    '#wawb#bwa#wa#.',
    '#abbb#bbb#bb#.',
    '#ubbu#uuu#uu#.',
    '##############'
  ],
  mall: [
    '.....####.....',
    '....#wwww#....',
    '....#w##w#....',
    '....#w##w#....',
    '..##########..',
    '..#h#wppw#p#..',
    '..#h#hpph#p#..',
    '.#whpppppppe#.',
    '.#whpppppppe#.',
    '.#whpppppppe#.',
    '.#hppppppppe#.',
    '.#pppppppppe#.',
    '.#eeeeeeeeee#.',
    '..##########..'
  ],
  park: [
    '......####.....',
    '.....#lggg#....',
    '...##lggggg#...',
    '..#lgggggggt#..',
    '..#gggggggtt#..',
    '.#gggggggggg#..',
    '#lggggggggggt#.',
    '#ggggggggggtt#.',
    '#ggttggggtttt#.',
    '.##tttttttt##..',
    '...###oo###....',
    '.....#oo#......',
    '.....#oo#......',
    '...########....'
  ],
  food: [
    '.....######.....',
    '...##yyyyyy##...',
    '..#yywyyyywyy#..',
    '.#yyyyyywyyyyy#.',
    '.#oooooooooooo#.',
    '################',
    '#gggttgggttgggg#',
    '.##rrr####rrr##.',
    '.#oooooooooooo#.',
    '.##############.',
    '.#yyyyyyyyyyyy#.',
    '..#oooooooooo#..',
    '...##########...'
  ],
  tower: [
    '......#......',
    '.....#r#.....',
    '....#rrr#....',
    '...#rrrrr#...',
    '..#########..',
    '...#wylyw#...',
    '...#wylyw#...',
    '..#########..',
    '....#rrr#....',
    '....#www#....',
    '...#wwwww#...',
    '...#rrrrr#...',
    '...#rrrrr#...',
    '..#ww###ww#..',
    '..#ww#b#ww#..',
    '.###########.'
  ],
  pin: [
    '.....######.....',
    '...##rrrrrr##...',
    '..#rhrrrrrrre#..',
    '.#rhwrrrrrrrre#.',
    '.#rhrr####rrre#.',
    '.#rrr#wwww#rre#.',
    '.#rrr#wwww#rre#.',
    '.#rrrr####rrre#.',
    '..#rrrrrrrrre#..',
    '..#rrrrrrrrre#..',
    '...#rrrrrrre#...',
    '....#rrrrre#....',
    '.....#rrre#.....',
    '......#re#......',
    '.......##.......'
  ],
  chat: [
    '.##############.',
    '#wwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwww#',
    '#ww##ww##ww##ww#',
    '#ww##ww##ww##ww#',
    '#wwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwww#',
    '#wsssssssssssss#',
    '.###ww#########.',
    '...#w#..........',
    '...##...........'
  ],
  sun: [
    '.......o.......',
    '.......o.......',
    '..o....o....o..',
    '...o..ooo..o...',
    '....ooyyyoo....',
    '....olylyyo....',
    '...olyyyyyyo...',
    'ooolyyyyyyyoooO',
    '...oyyyyyyyo...',
    '....oyyyyyo....',
    '....ooyyyoo....',
    '...o..ooo..o...',
    '..o....o....o..',
    '.......o.......',
    '.......o.......'
  ],
  pencil: ['........##..','.......#pp#.','......#pppp#','.....#w#pp#.','....#yyw##..','...#lyyo#...','..#lyyo#....','.#lyyo#.....','.#wyo#......','#ff##.......','###.........','##..........'],
  plus: ['....##....','....##....','....##....','....##....','##########','##########','....##....','....##....','....##....','....##....'],
  minus: ['..........','..........','..........','..........','##########','##########','..........','..........','..........','..........'],
  target: ['......##......','......##......','....######....','...##....##...','..##......##..','..#...##...#..','###..####..###','###..####..###','..#...##...#..','..##......##..','...##....##...','....######....','......##......','......##......'],
  expand: ['#####..#####','#####..#####','##........##','##........##','##........##','............','............','##........##','##........##','##........##','#####..#####','#####..#####'],
  shrink: ['...##..##...','...##..##...','...##..##...','#####..#####','#####..#####','............','............','#####..#####','#####..#####','...##..##...','...##..##...','...##..##...'],
  help: ['..######..','.########.','###....###','##.....###','......###.','.....###..','....###...','....##....','....##....','..........','....##....','....##....'],
  close: ['##......##','###....###','.###..###.','..######..','...####...','...####...','..######..','.###..###.','###....###','##......##'],
};

function icon(name) {
  return name === 'logo' ? robot('blue', 'logo') : pixelArt(icons[name]);
}

document.querySelectorAll('[data-icon]').forEach(el => el.append(icon(el.dataset.icon)));
