// Pixel-art RPG asset generator — pure Node (zlib), no deps.
// Generates a cohesive set: hero + monsters, each on a transparent 32x32 grid,
// scaled up 8x to crisp PNGs, plus a 1x sprite sheet. Run: node scripts/gen_pixel_rpg.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'textures', 'pixel-rpg');
mkdirSync(OUT, { recursive: true });

const SIZE = 32, SCALE = 8;

// --- minimal PNG encoder (RGBA8) ---
function crc32(buf) {
  let c, t = crc32.t;
  if (!t) { t = crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } }
  c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type), body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(rgba, w, h) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// draw a 32x32 grid (array of strings) with a palette to scaled rgba buffer
function render(grid, pal, scale = SCALE) {
  const w = SIZE * scale, h = SIZE * scale, buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ch = grid[y]?.[x] ?? ' ', c = pal[ch];
    if (!c) continue;
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      const px = ((y * scale + dy) * w + (x * scale + dx)) * 4;
      buf[px] = c[0]; buf[px + 1] = c[1]; buf[px + 2] = c[2]; buf[px + 3] = c[3] ?? 255;
    }
  }
  return { buf, w, h };
}
const save = (name, grid, pal) => { const { buf, w, h } = render(grid, pal); writeFileSync(join(OUT, name + '.png'), png(buf, w, h)); console.log('wrote', name + '.png'); };

// shared outline/shade palette helper
const O = [26, 22, 40], W = [0, 0, 0, 0];

// ---------------- HERO (knight) ----------------
const hero = [
  '                                ',
  '                                ',
  '          oooooo                ',
  '         oYYYYYYo               ',
  '        oYssssssYo              ',
  '        oYsffffsYo              ',
  '        osffPPffso              ',
  '        osfPbbPfso              ',
  '         offffffo               ',
  '          oRRRRo                ',
  '         oRRRRRRo               ',
  '        oRgggggggo              ',
  '       oRgGGGGGGgo              ',
  '      ooRgGwwwwGgoo             ',
  '     oCCRgGwBBwGgRCCo           ',
  '     oCCRgGGwwGGgRCCo           ',
  '       RgGGGGGGGGgR             ',
  '       RggbbbbbbggR             ',
  '        obbbbbbbbo              ',
  '        obbb  bbbo              ',
  '        obb    bbo              ',
  '        obb    bbo              ',
  '       oLLo    oLLo             ',
  '       oLLo    oLLo             ',
  '       oLLo    oLLo             ',
  '      oKKKo    oKKKo            ',
  '                                ',
  '                                ',
];
const heroPal = {
  o: O, Y: [120, 90, 60], s: [240, 210, 170], f: [255, 230, 195], P: [60, 40, 30], b: [70, 130, 200],
  R: [200, 60, 60], g: [120, 130, 145], G: [180, 190, 205], w: [235, 240, 250], B: [70, 130, 200],
  C: [150, 110, 60], L: [90, 70, 120], K: [60, 45, 80], ' ': W,
};
save('hero', hero, heroPal);

// ---------------- SLIME ----------------
const slime = [
  '                                ',
  '                                ',
  '                                ',
  '                                ',
  '                                ',
  '            oooooo              ',
  '          ooGGGGGGoo            ',
  '         oGGwwGGGGGo            ',
  '        oGGwwwGGGGGGo           ',
  '       oGGGGGGGGGGGGo           ',
  '      oGbbGGGGGGbbGGo           ',
  '      oGbbGGGGGGbbGGo           ',
  '      oGGGGGGGGGGGGGo           ',
  '      oGGGGMMMMGGGGGo           ',
  '      oGGGGGGGGGGGGGo           ',
  '       oGGGGGGGGGGGo            ',
  '        ooGGGGGGGoo             ',
  '          oooooooo              ',
  '                                ',
  '                                ',
];
const slimePal = { o: O, G: [80, 200, 120], w: [200, 255, 220], b: [30, 40, 60], M: [40, 70, 50], ' ': W };
save('monster_slime', slime, slimePal);

// ---------------- BAT ----------------
const bat = [
  '                                ',
  '                                ',
  '     oo            oo            ',
  '    oPPo          oPPo           ',
  '   oPPPo  oooooo  oPPPo          ',
  '  oPPPPoooPPPPPPoooPPPPo         ',
  ' oPPPPPPoPwwPPwwPoPPPPPPo        ',
  ' oPPPPPPoPwRwwRwPoPPPPPPo        ',
  '  oPPPPPoPPPffPPPoPPPPPo         ',
  '   ooPPPPPPffffPPPPPPoo          ',
  '      oPPPPffffPPPPo             ',
  '        oPPPffffPPo              ',
  '          oPffffPo              ',
  '           oPffPo               ',
  '            oPPo                ',
  '                                ',
];
const batPal = { o: O, P: [90, 60, 120], w: [220, 230, 255], R: [200, 60, 60], f: [240, 240, 240], ' ': W };
save('monster_bat', bat, batPal);

// ---------------- SKELETON ----------------
const skel = [
  '                                ',
  '          oooooo                ',
  '         offffffo               ',
  '        offffffffo              ',
  '        ofbbffbbfo              ',
  '        offffffffo              ',
  '        ofTTTTTTfo              ',
  '         offffffo               ',
  '          oo  oo                ',
  '         offffffo               ',
  '        offWffWffo              ',
  '       o ffWffWff o             ',
  '      o  ffWffWff  o            ',
  '         ffffffff               ',
  '         offffffo               ',
  '         offffffo               ',
  '         off  ffo               ',
  '         off  ffo               ',
  '         off  ffo               ',
  '        offo  offo              ',
  '                                ',
];
const skelPal = { o: O, f: [235, 235, 225], b: [40, 40, 50], T: [120, 120, 110], W: [200, 200, 190], ' ': W };
save('monster_skeleton', skel, skelPal);

// ---------------- DRAGON (boss) ----------------
const drg = [
  '                  ooo           ',
  '              ooooRRRo          ',
  '             oRRRRRRYo          ',
  '            oRRRwwRRo           ',
  ' oo        oRRRRRRRo            ',
  ' oRo      oRRRRRRRo             ',
  ' oRRoo   oRRRRRRRo              ',
  '  oRRRo oRRRRRRRo               ',
  '   oRRRoRRRRRRRo                ',
  '    oRRRRRRRRRRRoo              ',
  '    oRRRRRRRRRRRRRo             ',
  '    oRRRRRRRRRRRRRRo            ',
  '   oRRRRRRRRRRRRRRRo            ',
  '   oRRRoRRRRRRRoRRRo            ',
  '   oRRo oRRoRRo oRRo            ',
  '   oo   oo  oo  oo              ',
  '                                ',
  '                                ',
];
const drgPal = { o: O, R: [200, 60, 50], Y: [255, 220, 90], w: [255, 240, 200], ' ': W };
save('monster_dragon', drg, drgPal);

// ---------------- sprite sheet (1x, 6 cols) ----------------
const sheetSprites = [[hero, heroPal], [slime, slimePal], [bat, batPal], [skel, skelPal], [drg, drgPal]];
const cols = sheetSprites.length, sw = SIZE * cols, sh = SIZE, sheet = Buffer.alloc(sw * sh * 4);
sheetSprites.forEach(([g, p], i) => {
  const { buf } = render(g, p, 1);
  for (let y = 0; y < SIZE; y++) buf.copy(sheet, ((y) * sw + i * SIZE) * 4, y * SIZE * 4, (y + 1) * SIZE * 4);
});
writeFileSync(join(OUT, 'spritesheet.png'), png(sheet, sw, sh));
console.log('wrote spritesheet.png');
