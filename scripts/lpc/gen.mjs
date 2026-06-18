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
  pink: '#e6cfd6', pink2: '#c79aa8', white: '#eef0f4', whited: '#c2c8d4',
  fel: '#7ef542', felq: '#3aa018', teal: '#2aa39a', orange: '#d9772a', orange2: '#a8551a',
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

const paladin = [ // holy plate + libram glow
  '......PPPP......','.....PppppP.....','.....PpXXpP.....','.....PppppP.....',
  '......IIII......','....IiGGGGiI....','...IiGPPPPGiI...','...iPPPPPPPPi...',
  '...iPPGGGGPPi...','...iPP**PPi....','..g.iPPPPi.g...','..g..IIII..g...',
  '.....I..I.....','.....I..I.....','....II..II....','...II....II...',
].map(r=>r.padEnd(16,'.'));
const palMap={P:C.pink,p:C.pink2,X:C.skin,I:C.steeld,i:C.steel2,G:C.gold,'*':C.gold2,g:C.gold,'.':null};

const hunter = [ // ranger w/ bow strung over shoulder
  'b.....LLLL......','b....LhhhhL.....','b....hsXXsh.....','b....hsXXsh.....','b.....hhhh......',
  'b...LLLLLLLL....','B..LggDDDDggL...','B..gDDDDDDDDg...','b..gDDDDDDDDg...','b..gbbDDbbDDg...',
  'b..LgDDDDgL....','b...LL.DD.LL....','b....D..D.....','.....D..D.....','....DD..DD....','...DD....DD...',
].map(r=>r.padEnd(16,'.'));
const huntMap={L:C.leaf3,h:C.leaf2,s:C.brown,X:C.skin,g:C.brown2,D:C.leaf,b:C.brown,B:C.gold,'.':null};

const priest = [ // white/gold robe
  '......WWWW......','.....WwwwwW.....','.....wsXXsw.....','.....wsXXsw.....','......wwww......',
  '....G.WWWW.G...','...GWWWWWWWWG...','..GWWWWWWWWWWG..','..WWWGGGGGWWW...','..WWW*GG*WWW....',
  '...WWWWWWWW....','....WWWWWW.....','.....W..W.....','.....W..W.....','....WW..WW....','...WW....WW...',
].map(r=>r.padEnd(16,'.'));
const prMap={W:C.white,w:C.whited,s:C.brown,X:C.skin,G:C.gold,'*':C.gold2,'.':null};

const shaman = [ // blue mail + totem feathers
  '....f.SSSS......','...f.SssssS.....','..f..SsXXsS.....','.....SssssS.....','......SSSS......',
  '....bBBBBBBb....','...bBBBBBBBBb...','..bBBBttBBBBb..','..bBBttttBBb...','..bBBttBBb.f...',
  '...bBBBBb..f...','....BBBB...f...','....B..B......','....B..B......','...BB..BB....','..BB....BB...',
].map(r=>r.padEnd(16,'.'));
const shMap={S:C.steel,s:C.steel2,X:C.skin,B:C.blue,b:C.blue2,t:C.teal,f:C.gold,'.':null};

const warlock = [ // dark robe + fel glow
  '.......C........','......CcC.......','.....CcccC......','.....cXXc.......','......CC........',
  '.....FCCCCF.....','...FCCCCCCCCF...','..FCCCffCCCCF..','..CCCfFFfCCC...','..CCCffffCCC...',
  '...CCCCCCCC.f..','....CCCCCC..f..','.....C..C.....','.....C..C.....','....CC..CC....','...CC....CC...',
].map(r=>r.padEnd(16,'.'));
const wlMap={C:C.cloth2,c:C.cloth,X:C.skin,F:C.felq,f:C.fel,'.':null};

const druid = [ // earth-orange leaf robe + antlers
  'B.....OOOO.....B','.B...OooooO...B.','..B..OoXXoO..B..','.....OooooO.....','......OOOO......',
  '....LOOOOOOLl...','...LOOOOOOOOL...','..LOOLLLLOOOL..','..OOLgggLOOO...','..OOLLLLLOOO...',
  '...OOOOOOOO....','....OOOOOO.....','.....O..O.....','.....O..O.....','....OO..OO....','...OO....OO...',
].map(r=>r.padEnd(16,'.'));
const drMap={O:C.orange,o:C.orange2,X:C.skin,L:C.leaf,l:C.leaf2,g:C.gold,B:C.bone,'.':null};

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

function grid(file, rows, cols, label){
  const CELL=GRID*PX, GAP=40, LBL=26;
  const cw=CELL+GAP, ch=CELL+GAP+LBL, n=rows.length, nr=Math.ceil(n/cols);
  const W=cols*cw+GAP, H=nr*ch+GAP+LBL;
  let body=`<rect width="${W}" height="${H}" fill="#1b2230"/>`;
  body+=`<text x="${GAP}" y="${GAP+8}" fill="#e7c14b" font-family="monospace" font-size="15" font-weight="bold">${label}</text>`;
  rows.forEach(([name,grd,map],i)=>{const c=i%cols,r=Math.floor(i/cols);
    const ox=GAP+c*cw, oy=GAP+LBL+r*ch;
    body+=`<rect x="${ox-6}" y="${oy-6}" width="${CELL+12}" height="${CELL+12}" fill="#0f1420" rx="6"/>`;
    body+=spriteSVG(grd,map,ox,oy);
    body+=`<text x="${ox+CELL/2}" y="${oy+CELL+20}" fill="#cfd6e2" font-family="monospace" font-size="15" text-anchor="middle">${name}</text>`;});
  writeFileSync(file,`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`);
  console.log('wrote '+file+' ('+W+'x'+H+')');
}

const heroes=[['Warrior',warrior,wMap],['Mage',mage,mMap],['Rogue',rogue,rMap],
  ['Paladin',paladin,palMap],['Hunter',hunter,huntMap],['Priest',priest,prMap],
  ['Shaman',shaman,shMap],['Warlock',warlock,wlMap],['Druid',druid,drMap]];
const mix=[...heroes.slice(0,3),['Worn Shortsword',sword,swMap],['Gnarled Staff',staff,stMap],
  ['Rusty Dagger',dagger,dgMap],['Forest Wolf',wolf,wfMap],['Webwood Lurker',spider,spMap],['Fire Demon',demon,dmMap]];
grid('out/lpc_showcase.svg', mix, 3, 'WORLD OF CLAUDECRAFT — LPC SPRITES');
grid('out/lpc_classes.svg', heroes, 3, 'WORLD OF CLAUDECRAFT — 9 CLASSES');
