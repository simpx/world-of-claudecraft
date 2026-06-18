// LPC-style pixel-art sprite generator (pure SVG, zero deps).
// "LPC" = Liberated Pixel Cup aesthetic: 16x16-ish tile, side/3-4 view,
// flat shaded pixels, hard outline. We draw heroes (the 9 classes), weapons,
// and Zone-1 monsters as SVG <rect> grids so they map to real game content.
//
// Usage: node scripts/lpc/gen.mjs  ->  out/lpc_showcase.svg
import { writeFileSync } from 'node:fs';

const PX = 12;       // pixel size in SVG units
const GRID = 16;     // sprite is 16x16 pixels

// palette helpers ------------------------------------------------------------
const C = {
  void: null,
  skin: '#e0a878', skin2: '#c98a5c',
  steel: '#b8c0cc', steel2: '#7e8896', steeld: '#4a525e',
  iron: '#5a6068', irond: '#33373d',
  gold: '#e7c14b', gold2: '#b9912b',
  red: '#c0392b', red2: '#8a261b',
  blue: '#3b6fd1', blue2: '#274d96',
  cloth: '#6c4fb0', cloth2: '#4a3580',
  leaf: '#3f8f4f', leaf2: '#2c6638', leaf3: '#1d4625',
  brown: '#7a5230', brown2: '#5a3a20',
  bone: '#efe6cf', boned: '#b9ad8f',
  fang: '#fff', eye: '#1a1a1a', fire: '#ff7a18', fire2: '#ffcf3a',
  fur: '#6b6f78', fur2: '#494d55', purp: '#7b3fb0', shadow: '#00000022',
};

// Draw from a string grid: rows of 16 chars, each char keys into a map.
function spriteSVG(rows, map, ox = 0, oy = 0) {
  let s = '';
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const col = map[ch];
      if (!col) return;
      s += `<rect x="${ox + x * PX}" y="${oy + y * PX}" width="${PX}" height="${PX}" fill="${col}"/>`;
    });
  });
  return s;
}

// ── Heroes ──────────────────────────────────────────────────────────────────
const warrior = [
  '................','......SSSS......','.....SssssS.....','.....SsXXsS.....',
  '.....SssssS.....','......IIII......','....IiTTTTiI....','...IiTTTTTTiI...',
  '...iTTTTTTTTi...','...iTTRRRRTTi...','..G.iTTTTi.G...','..G..IIII..G...',
  '.....I..I.....','.....I..I.....','....II..II....','...II....II...',
].map(r=>r.padEnd(16,'.'));
const wMap={S:C.steel,s:C.steel2,X:C.skin,I:C.steeld,i:C.iron,T:C.steel,R:C.red,G:C.gold,'.':null};

const mage = [
  '.......C........','......CcC.......','.....CcccC......','.....cXXc.......',
  '.....cXXc.......','......CC........','.....bMMMb......','....bMMMMMb.....',
  '...bMMMMMMMb....','...bMM**MMb....','...bMMMMMMb....','....bMMMMb..F...',
  '.....bMMb...F...','.....M..M..F...','....MM..MM.F...','...MM....MM.f..',
].map(r=>r.padEnd(16,'.'));
const mMap={C:C.cloth,c:C.cloth2,X:C.skin,b:C.cloth2,M:C.cloth,'*':C.gold,F:C.brown,f:C.fire2,'.':null};

const rogue = [
  '......LLLL......','.....LhhhhL.....','.....hsXXsh.....','.....hsXXsh.....',
  '......hhhh......','....LLLLLLLL....','...LggDDDDggL...','...gDDDDDDDDg...',
  'd..gDDDDDDDDg..d','d..gDDbbbbDDg..d','dd.LgDDDDgL.dd.','...LL.DD.LL....',
  '.....D..D.....','.....D..D.....','....DD..DD....','...DD....DD...',
].map(r=>r.padEnd(16,'.'));
const rMap={L:C.leaf2,h:C.leaf3,s:C.brown,X:C.skin,g:C.brown2,D:C.leaf,b:C.gold,d:C.iron,'.':null};

// ── Weapons ───────────────────────────────────────────────────────────────
const sword = [
  '.......SS.......','.......SS.......','......SssS......','......SssS......',
  '......SssS......','......SssS......','......SssS......','....GGGGGGGG....',
  '.......BB.......','.......BB.......','.......BB.......','.......BB.......',
  '......BBBB......','................','................','................',
].map(r=>r.padEnd(16,'.'));
const swMap={S:C.steel,s:C.steel2,G:C.gold,B:C.brown,'.':null};

const staff = [
  '.......**.......','......*FF*......','......*FF*......','.......**.......',
  '.......WW.......','.......WW.......','.......WW.......','.......WW.......',
  '.......WW.......','.......WW.......','.......WW.......','.......WW.......',
  '.......WW.......','.......WW.......','......WWWW......','................',
].map(r=>r.padEnd(16,'.'));
const stMap={'*':C.gold,F:C.fire,W:C.brown,'.':null};

const dagger = [
  '.......S........','.......Ss.......','.......Ss.......','.......Ss.......',
  '......GGGG......','.......BB.......','.......BB.......','......BBBB......',
  '................','................','................','................',
  '................','................','................','................',
].map(r=>r.padEnd(16,'.'));
const dgMap={S:C.steel,s:C.steel2,G:C.gold,B:C.brown,'.':null};

// ── Monsters ──────────────────────────────────────────────────────────────
const wolf = [ // Forest Wolf
  '................','.F............F.','.FF..........FF.','.FfF........FfF.',
  '..FFF.FFFF.FFF..','...FFFFFFFFFF...','..FFEFFFFFFEFF..','.FFFFFFFFFFFFFF.',
  'FFFFFFFFFFFFFFFF','FFFFFFFFFFFFFFFF','.WW.FF.FF.FF.WW.','.f.FF.FF.FF.FF.f',
  '...FF.FF.FF.FF..','...W..W..W..W...','................','................',
].map(r=>r.padEnd(16,'.'));
const wfMap={F:C.fur,f:C.fur2,E:C.fire2,W:C.bone,'.':null};

const spider = [ // Webwood Lurker
  '..L..........L..','..L.LLLLLLLL.L..','...LLkkkkkkLL...','..LLkRRkkRRkLL..',
  '.LLkkkkkkkkkkLL.','LLkkPkPPkPkkkkLL','LLkkkkkkkkkkkkLL','.LLkkkkkkkkkkLL.',
  '..LLkkkkkkkkLL..','.L.LLkkkkkkLL.L.','L...LLkkkkLL...L','.....LL..LL.....',
  '...L........L...','..L..........L..','................','................',
].map(r=>r.padEnd(16,'.'));
const spMap={L:C.fur2,k:C.purp,R:C.red,P:C.fire2,'.':null};

const demon = [ // Fire Demon (warlock imp)
  '..H........H..','..HH......HH..','...rrrrrrrr...','..rrEErrEErr..',
  '.rrrrrrrrrrrr.','.rrrFFFFFFrr.','.rrrrrrrrrrrr.','..rfrffffrfr..',
  '..rrffffffrr..','...rffffffr...','...f.r..r.f...','...f.r..r.f...',
  '....rr..rr....','...ff....ff...','..............','..............',
].map(r=>r.padEnd(16,'.'));
const dmMap={H:C.red2,r:C.red,E:C.gold,F:C.fire,f:C.fire2,'.':null};

const items = [
  ['Warrior',  warrior, wMap],['Mage',   mage,  mMap],['Rogue', rogue, rMap],
  ['Worn Shortsword', sword, swMap],['Gnarled Staff', staff, stMap],['Rusty Dagger', dagger, dgMap],
  ['Forest Wolf', wolf, wfMap],['Webwood Lurker', spider, spMap],['Fire Demon', demon, dmMap],
];

const COLS=3, CELL=GRID*PX, GAP=40, LBL=26;
const cw=CELL+GAP, ch=CELL+GAP+LBL;
const W=COLS*cw+GAP, H=3*ch+GAP+LBL;
let body=`<rect width="${W}" height="${H}" fill="#1b2230"/>`;
const sect=['HEROES','WEAPONS','MONSTERS'];
items.forEach(([name,rows,map],i)=>{
  const col=i%COLS, r=Math.floor(i/COLS);
  const ox=GAP+col*cw, oy=GAP+LBL+r*ch;
  body+=`<rect x="${ox-6}" y="${oy-6}" width="${CELL+12}" height="${CELL+12}" fill="#0f1420" rx="6"/>`;
  body+=spriteSVG(rows,map,ox,oy);
  body+=`<text x="${ox+CELL/2}" y="${oy+CELL+20}" fill="#cfd6e2" font-family="monospace" font-size="15" text-anchor="middle">${name}</text>`;
  if(col===0) body+=`<text x="${GAP}" y="${oy-12}" fill="#e7c14b" font-family="monospace" font-size="13" font-weight="bold">${sect[r]}</text>`;
});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`;
writeFileSync('out/lpc_showcase.svg', svg);
console.log('wrote out/lpc_showcase.svg ('+W+'x'+H+')');
