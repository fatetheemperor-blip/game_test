/**
 * ตัวหมากพิกเซลอาร์ต 12x12 ตามอีโมจิของผู้เล่น
 * แต่ละตัว: palette (ตัวอักษร → สี) + map 12 แถว แถวละ 12 ตัวอักษร ('.' = โปร่งใส)
 */
const SPRITES = {
  '🦊': {
    palette: { o: '#f97316', d: '#9a3412', w: '#fff7ed', k: '#1f2937' },
    map: [
      '.d........d.',
      '.od......do.',
      '.ooo....ooo.',
      '.oooooooooo.',
      'oooooooooooo',
      'ookwoooowkoo',
      'oooooooooooo',
      'owwwwoowwwwo',
      '.wwwwkkwwww.',
      '..wwwwwwww..',
      '...wwwwww...',
      '............',
    ],
  },
  '🐼': {
    palette: { w: '#f8fafc', k: '#1f2937', p: '#f9a8d4' },
    map: [
      '.kk......kk.',
      'kkkk....kkkk',
      'kkwwwwwwwwkk',
      '.wwwwwwwwww.',
      'wwkkwwwwkkww',
      'wkkwkwwkwkkw',
      'wkkkwwwwkkkw',
      'wwwwwkkwwwww',
      'wwwwwwwwwwww',
      '.wpwwwwwwpw.',
      '..wwwwwwww..',
      '............',
    ],
  },
  '🦁': {
    palette: { m: '#b45309', y: '#fbbf24', k: '#1f2937', n: '#7c2d12' },
    map: [
      '..mmmmmmmm..',
      '.mmmmmmmmmm.',
      'mmyyyyyyyymm',
      'mmyyyyyyyymm',
      'myykyyyykyym',
      'myyyyyyyyyym',
      'myyyynnyyyym',
      'mmyyykkyyymm',
      'mmmyyyyyymmm',
      '.mmmmmmmmmm.',
      '..mmmmmmmm..',
      '............',
    ],
  },
  '🐸': {
    palette: { g: '#22c55e', G: '#15803d', w: '#f8fafc', k: '#1f2937', p: '#f472b6' },
    map: [
      '............',
      '.www....www.',
      'wwkww..wwkww',
      'gwwwggggwwwg',
      'gggggggggggg',
      'gpggggggggpg',
      'ggGGGGGGGGgg',
      'gggggggggggg',
      '.gggggggggg.',
      '..gg....gg..',
      '.ggg....ggg.',
      '............',
    ],
  },
  '🐙': {
    palette: { q: '#d946ef', Q: '#86198f', w: '#f8fafc', k: '#1f2937' },
    map: [
      '...qqqqqq...',
      '..qqqqqqqq..',
      '.qqqqqqqqqq.',
      '.qwkqqqqwkq.',
      '.qkkqqqqkkq.',
      '.qqqqqqqqqq.',
      '..qqqQQqqq..',
      '.qqqqqqqqqq.',
      'qq.qq..qq.qq',
      'q..q....q..q',
      '.q..q..q..q.',
      '............',
    ],
  },
  '🦄': {
    palette: { w: '#f8fafc', h: '#facc15', m: '#a855f7', M: '#ec4899', k: '#1f2937', p: '#f9a8d4' },
    map: [
      '.........h..',
      '........hh..',
      '....mm.hh...',
      '...mMwwww...',
      '..mMwwwwww..',
      '.mMwwwkwwww.',
      '.mMwwwkwwwww',
      'mMwwwwwwwwpw',
      'mMwwwwwwwwww',
      'mM.wwwwwwww.',
      'm...wwwwww..',
      '............',
    ],
  },
};

const cache = new Map();

/** คืน SVG พิกเซลของอีโมจินั้น หรือ null ถ้ายังไม่มีสไปรต์ */
export function pixelSprite(emoji) {
  if (cache.has(emoji)) return cache.get(emoji);
  const s = SPRITES[emoji];
  if (!s) return null;
  let rects = '';
  s.map.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const fill = s.palette[ch];
      if (fill) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${fill}"/>`;
    });
  });
  const svg = `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  cache.set(emoji, svg);
  return svg;
}
