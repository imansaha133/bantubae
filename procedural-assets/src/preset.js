import { createAvatar } from './bang.js';
import { attachAccessory, setFaceDetail } from './animasi.js';

// Preset karakter kampung/sekolah: satu panggilan jadi tokoh utuh
// (outfit, rambut, aksesori, kulit, skala, ekspresi bawaan).
// createPreset('ojol') -> avatar siap pose/tempatkan.
// Opsi tambahan diteruskan ke createAvatar (mis. seed, expression).
export const CHARACTER_PRESETS = Object.freeze({
  anakSd:        { outfit:'sd', hairStyle:'spikes', scale:0.72,
                   accessories:['topi_sekolah','backpack'], expression:'happy' },
  siswiSd:       { outfit:'sdRok', hairStyle:'twinTails', scale:0.72,
                   accessories:['topi_sekolah','backpack'], expression:'happy' },
  anakSmp:       { outfit:'smp', hairStyle:'sidePart', scale:0.85,
                   accessories:['backpack'], expression:'smile' },
  siswiSmpHijab: { outfit:'smpHijab', hairStyle:'bald', scale:0.85,
                   accessories:[['hijab','#34558b'],'backpack'], expression:'smile' },
  anakSma:       { outfit:'sma', hairStyle:'curtains', scale:0.95,
                   accessories:['tas_selempang'], expression:'smirk' },
  siswiSma:      { outfit:'smaRok', hairStyle:'waves', scale:0.93,
                   accessories:['tas_selempang'], expression:'smile' },
  pramuka:       { outfit:'pramuka', hairStyle:'sidePart', scale:0.88,
                   accessories:['scarf','backpack'], expression:'determined' },
  guru:          { outfit:'batik', hairStyle:'sidePart', scale:1,
                   accessories:['glasses_round','tas_selempang'], expression:'smile' },
  guruHijab:     { outfit:'gamis', hairStyle:'bald', scale:0.96,
                   accessories:[['hijab','#8a3b55'],'glasses_round'], expression:'happy' },
  kepalaSekolah: { outfit:'batik', hairStyle:'quiff', scale:1.02,
                   accessories:['glasses_round'], expression:'determined',
                   hair:'#3a3a3a' },
  ojol:          { outfit:'ojol', hairStyle:'spikes', scale:1,
                   accessories:['helm_motor','tas_selempang'], expression:'smile' },
  satpam:        { outfit:'satpam', hairStyle:'sidePart', scale:1.03,
                   accessories:['cap'], expression:'determined' },
  pedagangBakso: { outfit:'apron', hairStyle:'spikes', scale:0.98,
                   accessories:['peci'], expression:'happy' },
  ibuHijab:     { outfit:'dasterHijab', hairStyle:'bald', scale:0.94,
                  accessories:[['hijab','#2e6b5e']], expression:'happy' },
  ibuWarung:     { outfit:'daster', hairStyle:'doubleBun', scale:0.94,
                   accessories:[], expression:'happy' },
  petani:        { outfit:'flanel', hairStyle:'spikes', scale:0.98,
                   accessories:['caping'], expression:'smile',
                   skin:'#c98d5f' },
  ketuaRt:       { outfit:'batik', hairStyle:'sidePart', scale:1,
                   accessories:['peci','glasses_round'], expression:'determined',
                   hair:'#8a7a6a', face:{ brows:'thick', wrinkles:true, mustache:'thin' } },
  kakek:         { outfit:'koko', hairStyle:'curtains', scale:0.95,
                   accessories:[['sarung','#2e4a3a']], expression:'happy',
                   hair:'#e8e8e8', skin:'#d9a878', face:{ wrinkles:true, brows:'thin' } },
  nenek:         { outfit:'kebaya', hairStyle:'doubleBun', scale:0.88,
                   accessories:['glasses_round'], expression:'happy',
                   hair:'#d8d8d8', skin:'#e0aa80' },
  // Meme Freekitiw: botak plontos, riasan mata gelap, lipstik ungu,
  // syal pink, headphone hitam besar, ekspresi datar.
  sulePrikitiw:  { outfit:'jasMarun', hairStyle:'sisirBelakang', scale:1,
                   accessories:[['pita_leher','#e83e8c'],'sunglasses',
                                ['headphone','#141418']],
                   expression:'deadpan', skin:'#f7ead9', hair:'#e8c87a',
                   face:{ mouth:'#7b2d8b', tongue:'#9b4dca', brows:'thick' },
                   faceDetails:['eyeshadow','lipstik','blush'] },
});

export const PRESET_NAMES = Object.freeze(Object.keys(CHARACTER_PRESETS));

export function createPreset(name, options = {}) {
  const preset = CHARACTER_PRESETS[name];
  if (!preset) throw new RangeError(`Preset tidak dikenal: ${name}`);
  const { accessories = [], faceDetails = [], ...avatarOptions } = preset;
  const avatar = createAvatar({ name, ...avatarOptions, ...options });
  const height = 1.55; // skala avatar sudah diterapkan ke grup aksesori
  for (const a of accessories) Array.isArray(a)
    ? attachAccessory(avatar, a[0], { height, color:a[1] })
    : attachAccessory(avatar, a, { height });
  if (faceDetails.length) setFaceDetail(avatar, faceDetails);
  avatar.userData.preset = name;
  return avatar;
}
