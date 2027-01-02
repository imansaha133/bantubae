// Hewan kampung blocky: badan kotak bidang warna sekeluarga tokoh Lite
// (bukan oval membulat). Satuan meter, Y-up, menghadap +Z, origin di
// tanah di bawah pusat badan. Opsi: seed, detail, color, scale, pose,
// time. Pose dihitung murni dari waktu absolut:
//   hewan.userData.setPose(t, 'stand'|'walk'|'sit'|'sleep'|'eat'|'hop')
import * as T from 'three';

function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });

// Kumpul kotak berwarna lalu gabung jadi satu mesh per bagian tubuh.
class Part {
  constructor() { this.geos = []; }
  box(w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) {
    const g = new T.BoxGeometry(w, h, d);
    const m = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    const c = new T.Color(color), n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    this.geos.push(g.toNonIndexed ? g : g);
    return this;
  }
  mesh() {
    let total = 0;
    const parts = this.geos.map(g => g.index ? g.toNonIndexed() : g);
    for (const g of parts) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
    let o = 0;
    for (const g of parts) {
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      col.set(g.attributes.color.array, o * 3);
      o += g.attributes.position.count;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const mesh = new T.Mesh(geo, MAT);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }
}

function build(spec, options) {
  const { seed = 1, detail = 'high', color, scale = 1, pose = 'stand', time = 0 } = options;
  const r = rng(seed * 7919 + spec.name.length);
  const hi = detail !== 'low';
  const fur = color ?? spec.colors[Math.floor(r() * spec.colors.length)];
  const dark = new T.Color(fur).multiplyScalar(0.72).getHex();
  const light = new T.Color(fur).lerp(new T.Color(0xffffff), 0.45).getHex();
  const g = new T.Group(); g.name = spec.name;
  const parts = {};
  const addPart = (name, x, y, z, fill) => {
    const p = new Part(); fill(p, { fur, dark, light, hi, r });
    const grp = new T.Group(); grp.position.set(x, y, z);
    grp.add(p.mesh()); g.add(grp); parts[name] = grp;
    return grp;
  };
  spec.build(addPart, { fur, dark, light, hi, r, seed });
  g.scale.setScalar(scale);
  g.userData.parts = parts;
  g.userData.setPose = (t, name = 'stand') => spec.pose(parts, t, name);
  spec.pose(parts, time, pose);
  let tris = 0;
  g.traverse(o => { if (o.geometry) tris += o.geometry.attributes.position.count / 3; });
  g.userData.triangles = tris;
  return g;
}

const eye = (p, x, y, z, s = 0.035) => p.box(s, s * 1.3, 0.012, x, y, z, 0x141414);

// Hewan berkaki empat generik; spesies membedakan proporsi & aksen.
function quadruped(cfg) {
  return {
    name: cfg.name, colors: cfg.colors,
    build(add, { fur, dark, light, hi, r }) {
      const { bw, bh, bl, legH, legW, headS, neckY } = cfg;
      const bodyY = legH + bh / 2;
      add('body', 0, 0, 0, p => {
        p.box(bw, bh, bl, 0, bodyY, 0, fur);
        p.box(bw * 0.92, bh * 0.55, bl * 0.96, 0, legH + bh * 0.28, 0, light); // perut
        if (cfg.patch) { // belang sapi/kucing
          const n = hi ? 5 : 3;
          for (let i = 0; i < n; i++)
            p.box(0.02, bh * (0.35 + r() * 0.3), bl * (0.18 + r() * 0.2),
              (i % 2 ? 1 : -1) * (bw / 2 + 0.005), bodyY + (r() - 0.5) * bh * 0.4,
              (r() - 0.5) * bl * 0.7, cfg.patch);
        }
        if (cfg.udder) p.box(bw * 0.5, 0.16, 0.3, 0, legH - 0.05, -bl * 0.28, 0xe8a7b8);
      });
      add('head', 0, neckY, bl / 2, p => {
        p.box(headS, headS * 0.92, headS * 0.95, 0, headS * 0.3, headS * 0.32, fur);
        p.box(headS * 0.62, headS * 0.5, headS * 0.55, 0, headS * 0.12, headS * 0.85, light); // moncong
        p.box(headS * 0.3, headS * 0.18, 0.03, 0, headS * 0.24, headS * 1.14, cfg.nose ?? 0x2b2b2b);
        eye(p, -headS * 0.3, headS * 0.48, headS * 0.81, headS * 0.14);
        eye(p, headS * 0.3, headS * 0.48, headS * 0.81, headS * 0.14);
        if (cfg.ears === 'point') for (const sx of [-1, 1]) {
          p.box(headS * 0.3, headS * 0.42, headS * 0.12, sx * headS * 0.32, headS * 0.92, headS * 0.22, fur, 0, 0, sx * -0.18);
          p.box(headS * 0.16, headS * 0.26, 0.02, sx * headS * 0.32, headS * 0.9, headS * 0.29, 0xe8a7b8, 0, 0, sx * -0.18);
        }
        if (cfg.ears === 'flop') for (const sx of [-1, 1])
          p.box(headS * 0.16, headS * 0.62, headS * 0.4, sx * headS * 0.55, headS * 0.35, headS * 0.25, dark, 0, 0, sx * 0.12);
        if (cfg.ears === 'side') for (const sx of [-1, 1])
          p.box(headS * 0.5, headS * 0.16, headS * 0.24, sx * headS * 0.68, headS * 0.62, headS * 0.2, fur, 0, 0, sx * -0.35);
        if (cfg.horns) for (const sx of [-1, 1]) {
          p.box(0.05, headS * 0.55, 0.05, sx * headS * 0.34, headS * 0.95, headS * 0.12, 0xd8cfc0, -0.5, 0, sx * -0.3);
          if (cfg.horns === 'curve') p.box(0.045, headS * 0.4, 0.045, sx * headS * 0.5, headS * 1.12, headS * 0.02, 0xd8cfc0, -1.1, 0, sx * -0.15);
        }
        if (cfg.beard) p.box(headS * 0.3, headS * 0.5, headS * 0.18, 0, -headS * 0.28, headS * 0.72, dark);
        if (cfg.collar) p.box(headS * 0.95, 0.07, headS * 0.8, 0, -headS * 0.12, headS * 0.1, cfg.collar);
      });
      const legPos = [[-1, 1, 'legFL'], [1, 1, 'legFR'], [-1, -1, 'legBL'], [1, -1, 'legBR']];
      for (const [sx, sz, name] of legPos)
        add(name, sx * (bw / 2 - legW / 2 - 0.01), legH, sz * (bl / 2 - legW / 2 - 0.03), p => {
          p.box(legW, legH, legW, 0, -legH / 2, 0, fur);
          p.box(legW * 1.05, legW * 0.55, legW * 1.35, 0, -legH + legW * 0.27, legW * 0.18, cfg.hoof ?? light);
        });
      add('tail', 0, bodyY + bh * 0.32, -bl / 2, p => {
        if (cfg.tail === 'up') p.box(0.07, cfg.tailLen, 0.07, 0, cfg.tailLen * 0.36, -0.08, fur, -0.55);
        else if (cfg.tail === 'curl') {
          p.box(0.07, cfg.tailLen * 0.6, 0.07, 0, cfg.tailLen * 0.2, -0.06, fur, -0.7);
          p.box(0.07, cfg.tailLen * 0.5, 0.07, 0, cfg.tailLen * 0.5, -cfg.tailLen * 0.32, light, 0.5);
        } else {
          p.box(0.06, cfg.tailLen, 0.06, 0, -cfg.tailLen * 0.42, -0.05, fur, 0.28);
          p.box(0.1, cfg.tailLen * 0.3, 0.1, 0, -cfg.tailLen * 0.92, -0.05 - cfg.tailLen * 0.26, dark);
        }
      });
    },
    pose(parts, t, name) {
      const S = Math.sin;
      for (const k of ['legFL', 'legFR', 'legBL', 'legBR']) parts[k].rotation.set(0, 0, 0);
      parts.head.rotation.set(0, 0, 0); parts.body.position.y = 0; parts.body.rotation.set(0, 0, 0);
      parts.tail.rotation.set(0, S(t * (name === 'walk' ? 6 : 2.4)) * 0.35, 0);
      if (name === 'walk') {
        const p = t * 7, a = 0.55;
        parts.legFL.rotation.x = S(p) * a; parts.legBR.rotation.x = S(p) * a;
        parts.legFR.rotation.x = S(p + Math.PI) * a; parts.legBL.rotation.x = S(p + Math.PI) * a;
        parts.body.position.y = Math.abs(S(p)) * 0.03;
        parts.head.rotation.x = S(p * 2) * 0.05;
      } else if (name === 'sit') {
        parts.legBL.rotation.x = -1.35; parts.legBR.rotation.x = -1.35;
        parts.body.rotation.x = -0.5; parts.body.position.y = -cfg.legH * 0.42;
        parts.head.rotation.x = 0.45;
      } else if (name === 'sleep') {
        for (const k of ['legFL', 'legFR', 'legBL', 'legBR']) parts[k].rotation.x = -1.45;
        parts.body.position.y = -cfg.legH * 0.82;
        parts.head.rotation.x = 0.35; parts.tail.rotation.y = 0;
      } else if (name === 'eat') {
        parts.head.rotation.x = 0.75 + S(t * 2.2) * 0.14;
      } else { // stand: kepala menoleh pelan
        parts.head.rotation.y = S(t * 0.6) * 0.4;
        parts.head.rotation.x = S(t * 1.3) * 0.05;
      }
    },
  };
}

function bird(cfg) {
  return {
    name: cfg.name, colors: cfg.colors,
    build(add, { fur, dark, light, hi, seed }) {
      const male = cfg.name !== 'ayam' || (seed % 2 === 0);
      const { bw, bh, bl, legH } = cfg;
      const bodyY = legH + bh / 2;
      add('body', 0, 0, 0, p => {
        p.box(bw, bh, bl, 0, bodyY, 0, fur);
        p.box(bw * 0.9, bh * 0.5, bl * 0.9, 0, legH + bh * 0.25, 0.02, light);
        for (const sx of [-1, 1]) // sayap
          p.box(0.035, bh * 0.62, bl * 0.72, sx * (bw / 2 + 0.012), bodyY + 0.01, -0.02, dark, 0.12, 0, sx * 0.08);
        if (cfg.tailUp) for (let i = -1; i <= 1; i++)
          p.box(0.05, cfg.tailLen, 0.03, i * 0.055, bodyY + bh * 0.45, -bl / 2 - 0.04, male ? cfg.tailColor : dark, -0.75, i * 0.22, 0);
        else p.box(bw * 0.55, 0.05, 0.2, 0, bodyY + bh * 0.3, -bl / 2 - 0.07, dark, -0.4);
      });
      add('head', 0, legH + bh * 0.85, bl / 2 - 0.02, p => {
        p.box(0.11, 0.22, 0.11, 0, 0.08, 0.02, fur, -0.25); // leher
        p.box(0.19, 0.19, 0.2, 0, 0.26, 0.08, fur);
        eye(p, -0.07, 0.3, 0.185, 0.032); eye(p, 0.07, 0.3, 0.185, 0.032);
        if (cfg.bill) p.box(0.17, 0.055, 0.2, 0, 0.22, 0.26, cfg.bill);
        else {
          p.box(0.09, 0.05, 0.13, 0, 0.23, 0.23, 0xf2a541, 0.35);
          p.box(0.07, 0.04, 0.1, 0, 0.19, 0.22, 0xe08a2e, 0.2);
        }
        if (male && cfg.comb) {
          for (let i = 0; i < 3; i++) p.box(0.035, 0.09 - Math.abs(i - 1) * 0.02, 0.07, 0, 0.4, 0.02 + i * 0.06, 0xd63a2f);
          p.box(0.04, 0.11, 0.06, 0, 0.1, 0.16, 0xd63a2f); // gelambir
        }
      });
      for (const [sx, name] of [[-1, 'legL'], [1, 'legR']])
        add(name, sx * bw * 0.26, legH, 0.02, p => {
          p.box(0.035, legH, 0.035, 0, -legH / 2, 0, cfg.legColor);
          for (let i = -1; i <= 1; i++)
            p.box(0.03, 0.025, 0.13, i * 0.04, -legH + 0.012, 0.05, cfg.legColor, 0, i * 0.4, 0);
        });
    },
    pose(parts, t, name) {
      const S = Math.sin;
      parts.legL.rotation.set(0, 0, 0); parts.legR.rotation.set(0, 0, 0);
      parts.head.rotation.set(0, 0, 0); parts.body.position.y = 0; parts.body.rotation.set(0, 0, 0);
      if (name === 'walk') {
        const p = t * 9;
        parts.legL.rotation.x = S(p) * 0.6; parts.legR.rotation.x = S(p + Math.PI) * 0.6;
        parts.head.rotation.x = S(p * 2) * 0.16; // kepala menyentak
        parts.body.position.y = Math.abs(S(p)) * 0.02;
      } else if (name === 'eat') {
        parts.head.rotation.x = 0.95 + Math.max(0, S(t * 5)) * 0.35; // mematuk
      } else if (name === 'sleep') {
        parts.body.position.y = -cfg.legH * 0.8;
        parts.head.rotation.set(0.5, 0.7, 0);
        parts.legL.rotation.x = -1.4; parts.legR.rotation.x = -1.4;
      } else if (name === 'sit') {
        parts.body.position.y = -cfg.legH * 0.75;
        parts.legL.rotation.x = -1.4; parts.legR.rotation.x = -1.4;
      } else {
        parts.head.rotation.y = S(t * 0.9) * 0.55;
      }
    },
  };
}

const SPECS = {
  kucing: quadruped({ name: 'kucing', colors: [0xf2a541, 0x8a8f98, 0x3a3a3a, 0xf5efe4],
    bw: 0.24, bh: 0.26, bl: 0.46, legH: 0.24, legW: 0.07, headS: 0.24, neckY: 0.46,
    ears: 'point', tail: 'up', tailLen: 0.42, nose: 0xe87a90, patch: 0xffffff }),
  anjing: quadruped({ name: 'anjing', colors: [0xb07a45, 0x6b4a2f, 0xe8dcc8, 0x3a3a3a],
    bw: 0.3, bh: 0.34, bl: 0.56, legH: 0.34, legW: 0.09, headS: 0.3, neckY: 0.62,
    ears: 'flop', tail: 'curl', tailLen: 0.36, collar: 0xd63a2f }),
  kambing: quadruped({ name: 'kambing', colors: [0xe8e0d0, 0x9a7b5a, 0x5a4a3a],
    bw: 0.34, bh: 0.42, bl: 0.68, legH: 0.48, legW: 0.09, headS: 0.3, neckY: 0.86,
    ears: 'side', horns: 'curve', beard: true, tail: 'up', tailLen: 0.22, hoof: 0x3a3a3a }),
  sapi: quadruped({ name: 'sapi', colors: [0xf5efe4, 0xb07a45],
    bw: 0.56, bh: 0.66, bl: 1.05, legH: 0.62, legW: 0.14, headS: 0.42, neckY: 1.14,
    ears: 'side', horns: 'straight', tail: 'down', tailLen: 0.72, udder: true,
    patch: 0x3a3a3a, nose: 0xe8a7b8, hoof: 0x3a3a3a }),
  ayam: bird({ name: 'ayam', colors: [0xf5efe4, 0xb07a45, 0x8a4a2f],
    bw: 0.3, bh: 0.34, bl: 0.44, legH: 0.24, legColor: 0xf2a541,
    comb: true, tailUp: true, tailLen: 0.34, tailColor: 0x1f6f5a }),
  bebek: bird({ name: 'bebek', colors: [0xf5efe4, 0xcfd8dc, 0x8a8f98],
    bw: 0.34, bh: 0.32, bl: 0.5, legH: 0.18, legColor: 0xf28c28, bill: 0xf28c28 }),
  katak: {
    name: 'katak', colors: [0x4caf50, 0x7cb342, 0x2e7d32],
    build(add, { fur, dark, light }) {
      add('body', 0, 0, 0, p => {
        p.box(0.34, 0.2, 0.4, 0, 0.16, 0, fur);
        p.box(0.28, 0.12, 0.34, 0, 0.08, 0.03, light);
        for (const sx of [-1, 1]) { // paha belakang terlipat
          p.box(0.13, 0.16, 0.3, sx * 0.24, 0.13, -0.06, dark, 0, sx * 0.25, 0);
          p.box(0.16, 0.04, 0.2, sx * 0.26, 0.02, 0.1, fur, 0, sx * -0.3, 0);
          p.box(0.07, 0.18, 0.07, sx * 0.12, 0.09, 0.2, fur); // kaki depan
        }
      });
      add('head', 0, 0.26, 0.16, p => {
        p.box(0.3, 0.14, 0.18, 0, 0, 0, fur);
        for (const sx of [-1, 1]) {
          p.box(0.09, 0.09, 0.09, sx * 0.1, 0.1, 0.02, fur);
          eye(p, sx * 0.1, 0.11, 0.07, 0.045);
        }
        p.box(0.2, 0.02, 0.02, 0, -0.04, 0.1, 0x1b3a1b);
      });
    },
    pose(parts, t, name) {
      const S = Math.sin;
      parts.body.position.y = 0; parts.body.rotation.set(0, 0, 0); parts.head.rotation.set(0, 0, 0);
      if (name === 'hop' || name === 'walk') {
        const p = (t * 1.6) % 1, air = Math.sin(p * Math.PI);
        parts.body.position.y = air * 0.32;
        parts.body.rotation.x = -air * 0.35;
      } else if (name === 'sleep') {
        parts.head.rotation.x = 0.25;
      } else {
        parts.body.position.y = S(t * 3) * 0.008; // napas
        parts.head.rotation.y = S(t * 0.5) * 0.3;
      }
    },
  },
};

export const hewan = Object.fromEntries(
  Object.entries(SPECS).map(([id, spec]) => [id, (options = {}) => build(spec, options)]));
