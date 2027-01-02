// Descriptions for the sculpted-lock generator in vendor/bang/hair.js.
// Katalog utama 24 model bernuansa Indonesia + universal (susunan hasil
// konsultasi Arena 2027-01-02). Model ekstra lama tetap tersedia di
// hairStylesExtra agar proyek lama tidak rusak.
export const hairStyles = Object.freeze({
  sidePart: { back:'short', sides:'short', fringe:'side', part:-1, volume:.9 },
  curtains: { back:'neck', sides:'short', fringe:'curtain', volume:1.1 },
  spikes: { back:'short', sides:'none', top:'spiky', fringe:'spiky', volume:1.25 },
  curls: { back:'short', top:'curly', volume:1.13 },
  buzz: { cap:.08, back:'none', sides:'none', fringe:'none', volume:.55 },
  pompadour: { cap:.55, back:'short', sides:'none', top:'quiff', fringe:'none', volume:1.45 },
  botakSamping: { cap:.05, back:'short', sides:'short', fringe:'none', hairline:.98, volume:.6 },
  sisirBelakang: { cap:.2, back:'short', sides:'short', fringe:'none', top:'swept', hairline:.93, volume:.75 },
  bald: { cap:0, back:'none', sides:'none', fringe:'none', volume:.5 },
  mangkok: { cap:.5, back:'chin', sides:'long', fringe:'straight', length:.62, volume:1.05 },
  twinTails: { tie:'pigtails', fringe:'straight', length:1.1 },
  doubleBun: { tie:'buns', fringe:'curtain', sides:'long' },
  kepangDua: { tie:'pigtails', fringe:'straight', sides:'long', length:1.35, volume:.9 },
  bob: { back:'chin', sides:'long', fringe:'straight', ends:'in', length:.78 },
  sebahu: { cap:.45, back:'shoulder', sides:'long', fringe:'side', volume:1.1, length:.95 },
  straightLong: { cap:.42, back:'long', sides:'long', fringe:'straight', volume:.95, length:1.35 },
  waves: { back:'long', sides:'long', fringe:'curtain', wavy:1, volume:1.15 },
  highPony: { tie:'fountain', fringe:'side', sides:'short', length:1.15 },
  ponyLow: { tie:'ponytail', fringe:'side', sides:'long', length:1.25 },
  braid: { tie:'braid', fringe:'swoop', sides:'short', length:1.2 },
  bunLow: { tie:'bun', fringe:'curtain', sides:'long', length:.9 },
  konde: { tie:'bun', fringe:'none', sides:'long', length:1.25, volume:1.3 },
  ikalIbu: { cap:.6, back:'chin', sides:'long', fringe:'curly', top:'curly', volume:1.35, length:.8 },
  keritingBulat: { cap:.85, back:'short', sides:'long', fringe:'curly', top:'curly', volume:1.75 }
});
export const hairStylesExtra = Object.freeze({
  quiff: { back:'short', sides:'none', top:'quiff', fringe:'none', volume:1.2 },
  mohawk: { back:'short', sides:'none', top:'mohawk', volume:1.2 },
  crew: { cap:.3, back:'short', sides:'none', fringe:'straight', volume:.85 },
  undercut: { cap:.5, back:'none', sides:'none', fringe:'side', part:1, volume:1.15 },
  messyLong: { cap:.5, back:'shoulder', sides:'long', fringe:'spiky', volume:1.25, length:1.1 },
  hime: { cap:.45, back:'long', sides:'long', fringe:'straight', volume:1.05, length:1.2 },
  dread: { cap:.55, back:'shoulder', sides:'long', fringe:'none', volume:1.2, length:1.15 },
  afro: { cap:.85, back:'short', sides:'long', fringe:'curly', top:'curly', volume:1.75 }
});
