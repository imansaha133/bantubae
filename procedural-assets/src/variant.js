import { CHARACTER_PRESETS, createPreset } from './preset.js';

// Seed visual yang stabil. Abaikan kapitalisasi dan spasi hasil salin dari PDF.
export function storySeed(title='', narration='') {
  const normalize=s=>String(s).normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
  const text=JSON.stringify([normalize(title),normalize(narration)]);
  let n=2166136261;
  for(let i=0;i<text.length;i++) n=Math.imul(n^text.charCodeAt(i),16777619);
  return n>>>0;
}

const wardrobe={
  kakek:['koko','batik','flanel'],
  nenek:['kebaya','daster','cardigan'],
  ibuWarung:['daster','blus','apron','kebaya'],
  ibuHijab:['dasterHijab','gamis'],
  guru:['batikGuru','batik','jasKepsek'],
  ketuaRt:['batik','koko','batikGuru'],
  petani:['flanel','koko']
};
const colors={
  koko:['#faf0d0','#97c4ba','#c0d3e4','#eed6b1'],
  batik:['#653342','#174e47','#293d68','#763f24'],
  batikGuru:['#23455a','#563654','#28564a','#684737'],
  jasKepsek:['#293349','#38353a','#39302c','#1f4140'],
  flanel:['#a33e34','#26646a','#886233','#4b5185'],
  apron:['#f3d394','#f6baa0','#badce5','#f8edd3'],
  blus:['#ffd084','#c9e9df','#efadbc','#ccbfeb'],
  cardigan:['#794668','#26716d','#a35339','#57639a'],
  kebaya:['#863e52','#255760','#673877','#96582e'],
  daster:['#204a75','#86435e','#257364','#904736'],
  dasterHijab:['#533760','#386655','#754057','#355979'],
  gamis:['#365c75','#5b3562','#357565','#944358']
};
const haircuts={
  kakek:['botakSamping','sidePart','sisirBelakang','curtains'],
  nenek:['konde','bunLow','doubleBun','bob'],
  ibuWarung:['ikalIbu','konde','bunLow','bob','sebahu'],
  siswiSd:['twinTails','kepangDua','bob'],
  siswiSma:['waves','braid','ponyLow','sebahu'],
  kepalaSekolah:['quiff','sidePart','sisirBelakang'],
  satpam:['crew','buzz'],ojol:['buzz','crew'],anakSd:['buzz','spikes','crew']
};
const ink=['#172435','#34393f','#413037','#354342'];
const bags=['#8c433a','#27556b','#594b7a','#275845','#905529'];
const scarves=['#693451','#225357','#2c4062','#c79474','#e7d7c5'];
const pickId=a=>Array.isArray(a)?a[0]:a;

function varyLook(spec, role, high, pick) {
  const senior=['kakek','nenek'].includes(role);
  const school=/^(anak|siswi)/.test(role)||role==='pramuka';
  const hijab=spec.accessories.some(a=>pickId(a)==='hijab');
  spec.skin=pick(['#efbf93','#dba078','#c58a62','#aa714e','#f1c89c']);
  spec.face={...spec.face,brows:pick(['thin','thick'])};
  spec.scale=+(spec.scale*pick([.96,.98,1.02,1.04])).toFixed(4);
  if(!hijab){
    spec.hair=pick(senior?['#faf5e9','#cbc8c2','#9b9793','#dcdde0']:
      ['kepalaSekolah','ketuaRt'].includes(role)?['#383333','#64564d','#827971']:
      ['#241b19','#412823','#191c22','#382d29']);
    if(high) spec.hairStyle=pick(haircuts[role]??['sidePart','crew','curtains','spikes']);
  }
  if(high && wardrobe[role]) spec.outfit=pick(wardrobe[role]);
  const outfit=spec.outfit;
  if(colors[outfit]){
    const color=pick(colors[outfit]);
    spec.clothes={color,pants:['gamis','daster','dasterHijab'].includes(outfit)?color:pick(ink)};
    if(['batik','batikGuru','daster','dasterHijab'].includes(outfit))
      spec.clothes.motif=pick(['#f0c884','#a3d1cb','#f4b2aa','#efd9b9']);
  }
  if(high && !senior && !spec.bodyType) {
    spec.bodyType=pick(school?['normal','slim','chubby']:['normal','chubby','slim','athletic']);
  }
  if(role==='nenek') spec.face.wrinkles=true;
  if(role==='kakek' && outfit!=='koko') spec.accessories=[];
  if(high && ['kakek','ibuWarung','petani','pedagangBakso'].includes(role) && pick([false,true]))
    spec.accessories.push('glasses_round');
  spec.accessories=spec.accessories.map(a=>{
    const id=pickId(a);
    if(id==='hijab') return [id,pick(school?['#f4f2ec',role==='siswiSmpHijab'?'#34558b':'#778497']:scarves)];
    if(['tas_selempang','backpack','sarung'].includes(id)) return [id,pick(bags)];
    if(['peci','glasses_round'].includes(id)) return [id,pick(ink)];
    return a;
  });
}

// Hasil berupa data biasa yang bisa disimpan di cast.json dan dipakai ulang.
export function resolveVariant(role,{seed=1,characterId=role,variation='high',overrides={}}={}) {
  if(!Object.hasOwn(CHARACTER_PRESETS,role)) throw new RangeError(`Preset tidak dikenal: ${role}`);
  if(!['none','low','high'].includes(variation)) throw new RangeError(`Variasi tidak dikenal: ${variation}`);
  const spec=structuredClone(CHARACTER_PRESETS[role]);
  if(role!=='sulePrikitiw' && variation!=='none'){
    let n=spec.seed=storySeed(seed,JSON.stringify([role,characterId]));
    const pick=items=>{
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return items[Math.floor(n/4294967296*items.length)];
    };
    varyLook(spec,role,variation==='high',pick);
  }
  if(overrides.outfit && overrides.outfit!==spec.outfit) spec.clothes={};
  const result={...spec,...structuredClone(overrides)};
  for(const key of ['face','clothes']){
    if(overrides[key]) result[key]={...spec[key],...overrides[key]};
  }
  if(overrides.clothes?.color && !overrides.clothes.pants &&
    ['daster','dasterHijab','gamis'].includes(result.outfit))
    result.clothes.pants=overrides.clothes.color;
  return result;
}

export function createVariant(role,options={}) {
  const spec=resolveVariant(role,options);
  const avatar=createPreset(role,spec);
  avatar.userData.variant=spec;
  return avatar;
}
