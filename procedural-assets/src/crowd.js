import * as T from 'three';
import { createPreset } from './preset.js';
import { createVariant } from './variant.js';

// Crowd generator + karakter acak bertema, deterministik dari seed.
// Tema koheren: seragam/hijab/peran mengikuti tema, bukan acak bebas.
export const CROWD_THEMES = Object.freeze({
  warga:       ['guru','ibuWarung','petani','ketuaRt','kakek','nenek','pedagangBakso'],
  pasar:       ['ibuWarung','pedagangBakso','petani','guruHijab','nenek','ojol'],
  sekolah_sd:  ['anakSd','siswiSd'],
  sekolah_smp: ['anakSmp','siswiSmpHijab'],
  sekolah_sma: ['anakSma','siswiSma','siswiSmaHijab'],
  pramuka:     ['pramuka','anakSmp','siswiSmpHijab'],
  guru:        ['guru','guruHijab','kepalaSekolah'],
  jalanan:     ['ojol','satpam','pedagangBakso','petani','ibuWarung'],
  campuran:    ['anakSd','anakSmp','guru','ojol','ibuWarung','petani','kakek','nenek'],
});
export const CROWD_THEME_NAMES = Object.freeze(Object.keys(CROWD_THEMES));

const SKINS = ['#f2c79b','#e8b48c','#d9a878','#c98d5f','#b87a4e'];
const HAIRS = ['#231d1c','#4a2e1c','#2e1d12','#5a4028','#d8d8d8'];
const EXPRESSIONS = ['smile','happy','neutral','smirk','determined','wink'];
const POSES = ['idle','idle','wave','point','clap','bertolak_pinggang','hold_phone'];

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function member(theme, rand, seed, variation) {
  const pool = CROWD_THEMES[theme];
  const preset = pool[Math.floor(rand() * pool.length)];
  const avatar = variation ? createVariant(preset,{seed,variation}) : createPreset(preset, {
    seed,
    skin: SKINS[Math.floor(rand() * SKINS.length)],
    hair: ['kakek','nenek'].includes(preset) ? '#dedbd5' : HAIRS[Math.floor(rand() * (HAIRS.length-1))],
    expression: EXPRESSIONS[Math.floor(rand() * EXPRESSIONS.length)],
  });
  return { avatar, preset,
           pose: POSES[Math.floor(rand() * POSES.length)],
           phase: rand() * 6.28 };
}

// Satu tokoh acak koheren dari tema.
export function createRandomCharacter(seed = 1, theme = 'warga') {
  if (!CROWD_THEMES[theme]) throw new RangeError(`Tema tidak dikenal: ${theme}`);
  const m = member(theme, rng(seed * 7919 + 13), seed);
  m.avatar.userData.random = { seed, theme, preset: m.preset };
  return m.avatar;
}

// Kerumunan: createCrowd('pasar', {count:24, seed:7, width:10, depth:4})
// Mengembalikan Group; userData.members = [{avatar,preset,pose,phase}]
// untuk di-pose tiap frame: poseAvatar(m.avatar, t + m.phase, m.pose).
export function createCrowd(theme = 'warga',
  { count = 12, seed = 1, width = 10, depth = 4, variation } = {}) {
  if (!CROWD_THEMES[theme]) throw new RangeError(`Tema tidak dikenal: ${theme}`);
  if (!Number.isInteger(count) || count < 1 || count > 64)
    throw new RangeError('count crowd harus bilangan bulat 1..64');
  const rand = rng(seed * 104729 + 7);
  const group = new T.Group();
  group.name = 'crowd-' + theme;
  const members = [];
  const cols = Math.ceil(Math.sqrt(count * width / Math.max(1, depth)));
  for (let i = 0; i < count; i++) {
    const m = member(theme, rand, seed * 1000 + i, variation);
    const col = i % cols, row = Math.floor(i / cols);
    const rows = Math.ceil(count / cols);
    m.avatar.position.set(
      -width / 2 + (cols === 1 ? width / 2 : col * width / (cols - 1))
        + (rand() - 0.5) * 0.5,
      0,
      -depth / 2 + (rows === 1 ? depth / 2 : row * depth / (rows - 1))
        + (rand() - 0.5) * 0.5);
    m.avatar.rotation.y = (rand() - 0.5) * 0.9;
    group.add(m.avatar);
    members.push(m);
  }
  group.userData = { theme, seed, count, members };
  return group;
}
