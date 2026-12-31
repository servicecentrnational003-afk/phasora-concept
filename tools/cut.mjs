// Cuts the poster objects and the three passes out of the supplied sheets
import sharp from 'sharp'; const c = (f, l, t, w, h, o) => sharp(`ref/${f}.png`).removeAlpha().extract({ left: l, top: t, width: w, height: h }).png().toFile(`ref/${o}.png`);
await Promise.all([c('posters', 108, 204, 310, 306, 'o1'), c('posters', 525, 192, 330, 330, 'o2'), c('posters', 940, 197, 340, 340, 'o3'), ...[76, 284, 492].map((y, i) => c('pass', 76, y, 486, 200, 't' + (i + 1)))]);
