// Kendaraan kampung prosedural blocky. Satuan meter, Y-up, menghadap
// +Z, origin di tanah di bawah pusat kendaraan. Opsi: seed, detail,
// color, scale, speed (m/detik untuk putaran roda).
//   kendaraan.userData = { parts, seatHeight, driverPose, setSpeed }
// Roda berputar lewat updateMoving(kendaraan, t) dari modul animasi;
// setir lewat parts.steer.rotation.y.
import * as T from 'three';

const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 });
const GLASS = 0x14424a, TIRE = 0x22262b, CHROME = 0xc9d2d8;

class Part {
  constructor() { this.geos = []; }
  box(w, h, d, x, y, z, color, rx = 0, ry = 0, rz = 0) {
    const g = new T.BoxGeometry(w, h, d);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    return this.add(g, color);
  }
  cyl(r, h, x, y, z, color, rx = 0, ry = 0, rz = 0, seg = 14) {
    const g = new T.CylinderGeometry(r, r, h, seg);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    return this.add(g, color);
  }
  add(g, color) {
    const c = new T.Color(color), n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    this.geos.push(g);
    return this;
  }
  mesh() {
    const parts = this.geos.map(g => g.index ? g.toNonIndexed() : g);
    let total = 0;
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

function wheel(r, w, hub = CHROME) {
  const p = new Part();
  p.cyl(r, w, 0, 0, 0, TIRE, 0, 0, Math.PI / 2, 18);
  p.cyl(r * 0.55, w + 0.012, 0, 0, 0, hub, 0, 0, Math.PI / 2, 10);
  for (let i = 0; i < 3; i++)
    p.box(w + 0.02, r * 1.7, r * 0.16, 0, 0, 0, hub, i * Math.PI / 3, 0, 0);
  return p.mesh();
}

function finish(name, g, parts, seatHeight, driverPose, speed) {
  g.name = name;
  g.userData.parts = parts;
  g.userData.seatHeight = seatHeight;
  g.userData.driverPose = driverPose;
  g.userData.speed = speed;
  g.userData.setSpeed = v => { g.userData.speed = v; };
  let tris = 0;
  g.traverse(o => { if (o.geometry) tris += o.geometry.attributes.position.count / 3; });
  g.userData.triangles = tris;
  return g;
}
const grp = (parent, x, y, z) => {
  const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g;
};

function motor(o = {}) {
  const { color = 0x1f9d63, scale = 1, speed = 0 } = o;
  const dark = new T.Color(color).multiplyScalar(0.7).getHex();
  const g = new T.Group(), parts = {};
  const body = new Part();
  body.box(0.34, 0.3, 0.85, 0, 0.52, -0.18, color);                 // bodi belakang
  body.box(0.4, 0.16, 0.72, 0, 0.74, -0.3, 0x2b2f36);               // jok
  body.box(0.3, 0.42, 0.16, 0, 0.62, 0.38, color, -0.35);           // tameng depan
  body.box(0.36, 0.08, 0.5, 0, 0.34, 0.12, dark);                   // pijakan kaki
  body.box(0.42, 0.34, 0.42, 0, 0.98, -0.78, 0x2b8a4a);             // box ojek
  body.box(0.3, 0.2, 0.5, 0, 0.34, -0.42, 0x3a3f47);                // mesin
  body.cyl(0.05, 0.5, 0.2, 0.3, -0.55, CHROME, Math.PI / 2.3);      // knalpot
  body.box(0.2, 0.14, 0.04, 0, 0.86, 0.52, 0xffe9a8, -0.35);        // lampu
  const bm = body.mesh(); g.add(bm); parts.body = bm;
  parts.steer = grp(g, 0, 0.78, 0.42);
  const st = new Part();
  st.cyl(0.025, 0.62, 0, 0.16, 0, 0x2b2f36, 0, 0, Math.PI / 2);     // setang
  for (const sx of [-1, 1]) {
    st.box(0.12, 0.05, 0.05, sx * 0.32, 0.16, 0, 0x2b2f36);
    st.cyl(0.012, 0.22, sx * 0.26, 0.3, 0, 0x2b2f36, 0, 0, sx * -0.3);
    st.box(0.13, 0.09, 0.02, sx * 0.32, 0.42, 0, CHROME);
  }
  st.cyl(0.03, 0.62, 0, -0.3, 0.1, CHROME, 0.35);                   // garpu
  parts.steer.add(st.mesh());
  parts.wheelF = grp(parts.steer, 0, -0.47, 0.22); parts.wheelF.add(wheel(0.31, 0.09));
  parts.wheelF.userData.radius = 0.31;
  parts.wheelB = grp(g, 0, 0.31, -0.72); parts.wheelB.add(wheel(0.31, 0.11));
  parts.wheelB.userData.radius = 0.31;
  g.scale.setScalar(scale);
  return finish('motor', g, parts, 0.82, 'ride_motor', speed);
}

function sepeda(o = {}) {
  const { color = 0xd63a2f, scale = 1, speed = 0 } = o;
  const g = new T.Group(), parts = {};
  const frame = new Part();
  frame.cyl(0.028, 0.62, 0, 0.62, 0.08, color, 1.15);               // pipa atas
  frame.cyl(0.028, 0.66, 0, 0.5, 0.22, color, 0.65);                // pipa bawah
  frame.cyl(0.028, 0.5, 0, 0.52, -0.28, color, -0.35);              // tiang jok
  for (const sx of [-1, 1]) {
    frame.cyl(0.02, 0.52, sx * 0.05, 0.42, -0.48, color, 1.05);
    frame.cyl(0.02, 0.5, sx * 0.05, 0.55, -0.42, color, 0.6);
  }
  frame.box(0.26, 0.07, 0.3, 0, 0.86, -0.36, 0x5a3a22);             // sadel
  frame.box(0.4, 0.05, 0.34, 0, 0.72, -0.72, CHROME);               // boncengan
  frame.box(0.36, 0.3, 0.3, 0, 0.68, 0.62, 0xc9a86a);               // keranjang
  frame.box(0.4, 0.05, 0.34, 0, 0.85, 0.62, 0xa8844e);
  const fm = frame.mesh(); g.add(fm); parts.body = fm;
  parts.steer = grp(g, 0, 0.88, 0.42);
  const st = new Part();
  st.cyl(0.022, 0.56, 0, 0.1, -0.04, CHROME, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) st.box(0.11, 0.045, 0.045, sx * 0.29, 0.1, -0.04, 0x2b2f36);
  st.cyl(0.025, 0.6, 0, -0.28, 0.06, color, 0.3);
  parts.steer.add(st.mesh());
  parts.wheelF = grp(parts.steer, 0, -0.53, 0.16); parts.wheelF.add(wheel(0.35, 0.05));
  parts.wheelF.userData.radius = 0.35;
  parts.wheelB = grp(g, 0, 0.35, -0.62); parts.wheelB.add(wheel(0.35, 0.05));
  parts.wheelB.userData.radius = 0.35;
  parts.pedal = grp(g, 0, 0.32, -0.08);
  const pd = new Part();
  pd.cyl(0.09, 0.03, 0.06, 0, 0, CHROME, 0, 0, Math.PI / 2, 12);
  pd.box(0.03, 0.34, 0.03, 0.09, 0, 0, 0x2b2f36);
  pd.box(0.16, 0.03, 0.1, 0.12, 0.17, 0, 0x2b2f36);
  pd.box(0.16, 0.03, 0.1, -0.12, -0.17, 0, 0x2b2f36);
  parts.pedal.add(pd.mesh());
  g.scale.setScalar(scale);
  return finish('sepeda', g, parts, 0.9, 'ride_bike', speed);
}

function becak(o = {}) {
  const { color = 0x12808a, scale = 1, speed = 0 } = o;
  const g = new T.Group(), parts = {};
  const body = new Part();
  body.box(1.05, 0.5, 0.75, 0, 0.62, 0.42, color);                  // bak penumpang
  body.box(0.95, 0.34, 0.16, 0, 0.78, 0.12, 0xb03030);              // sandaran
  body.box(0.95, 0.14, 0.5, 0, 0.62, 0.42, 0xb03030);               // jok penumpang
  body.box(1.1, 0.07, 0.95, 0, 1.62, 0.35, 0xf2a541);               // atap
  for (const sx of [-1, 1]) for (const zz of [0.0, 0.72])
    body.cyl(0.022, 0.78, sx * 0.5, 1.24, zz, CHROME);
  body.box(0.7, 0.3, 0.04, 0, 0.55, 0.82, 0xf5efe4);                // papan nama
  body.cyl(0.03, 0.9, 0, 0.55, -0.35, color, 1.2);                  // rangka ke pengemudi
  body.box(0.3, 0.08, 0.3, 0, 1.0, -0.72, 0x2b2f36);               // sadel pengemudi
  const bm = body.mesh(); g.add(bm); parts.body = bm;
  parts.wheelFL = grp(g, -0.58, 0.34, 0.45); parts.wheelFL.add(wheel(0.34, 0.06));
  parts.wheelFR = grp(g, 0.58, 0.34, 0.45); parts.wheelFR.add(wheel(0.34, 0.06));
  parts.wheelB = grp(g, 0, 0.35, -0.78); parts.wheelB.add(wheel(0.35, 0.06));
  for (const k of ['wheelFL', 'wheelFR', 'wheelB']) parts[k].userData.radius = 0.34;
  parts.steer = grp(g, 0, 1.02, -0.5);
  const st = new Part();
  st.cyl(0.022, 0.58, 0, 0, 0, CHROME, 0, 0, Math.PI / 2);
  for (const sx of [-1, 1]) st.box(0.11, 0.045, 0.045, sx * 0.3, 0, 0, 0x2b2f36);
  parts.steer.add(st.mesh());
  g.scale.setScalar(scale);
  return finish('becak', g, parts, 1.04, 'ride_bike', speed);
}

function angkot(o = {}) {
  const { color = 0xf2b01e, scale = 1, speed = 0 } = o;
  const g = new T.Group(), parts = {};
  const body = new Part();
  body.box(1.75, 0.85, 4.3, 0, 0.85, 0, color);
  body.box(1.7, 0.75, 3.9, 0, 1.62, -0.12, color);
  body.box(1.78, 0.12, 4.0, 0, 2.05, -0.12, 0xf5efe4);              // atap
  body.box(1.5, 0.55, 0.06, 0, 1.62, 1.86, GLASS, -0.12);           // kaca depan
  body.box(1.5, 0.5, 0.06, 0, 1.62, -2.08, GLASS);
  for (const sx of [-1, 1]) {
    body.box(0.05, 0.52, 3.2, sx * 0.86, 1.66, -0.25, GLASS);       // kaca samping
    body.box(0.06, 0.3, 4.32, sx * 0.88, 0.62, 0, 0x12808a);        // strip
    body.box(0.05, 1.5, 0.9, sx * 0.87, 1.15, 1.35, color);         // pintu depan
  }
  body.box(0.62, 0.34, 0.08, 0, 2.28, 1.7, 0x2b2f36);               // papan trayek
  body.box(1.5, 0.3, 0.08, 0, 0.78, 2.17, 0x2b2f36);
  for (const sx of [-1, 1]) body.box(0.34, 0.2, 0.06, sx * 0.6, 1.05, 2.16, 0xffe9a8);
  const bm = body.mesh(); g.add(bm); parts.body = bm;
  const wp = [[-0.82, 1.45, 'wheelFL'], [0.82, 1.45, 'wheelFR'], [-0.82, -1.45, 'wheelBL'], [0.82, -1.45, 'wheelBR']];
  for (const [x, z, name] of wp) {
    parts[name] = grp(g, x, 0.42, z); parts[name].add(wheel(0.42, 0.24));
    parts[name].userData.radius = 0.42;
  }
  g.scale.setScalar(scale);
  return finish('angkot', g, parts, 1.05, 'drive', speed);
}

function mobil(o = {}) {
  const { color = 0x2e7fc2, scale = 1, speed = 0 } = o;
  const g = new T.Group(), parts = {};
  const body = new Part();
  body.box(1.72, 0.62, 4.1, 0, 0.68, 0, color);
  body.box(1.56, 0.58, 2.0, 0, 1.24, -0.18, color);
  body.box(1.58, 0.44, 1.9, 0, 1.26, -0.18, GLASS);
  body.box(1.6, 0.09, 1.7, 0, 1.56, -0.2, color);
  body.box(1.74, 0.22, 0.18, 0, 0.42, 2.08, 0x2b2f36);
  body.box(1.74, 0.22, 0.18, 0, 0.42, -2.08, 0x2b2f36);
  for (const sx of [-1, 1]) {
    body.box(0.4, 0.18, 0.06, sx * 0.58, 0.82, 2.06, 0xffe9a8);
    body.box(0.4, 0.16, 0.06, sx * 0.58, 0.86, -2.06, 0xd63a2f);
    body.box(0.16, 0.12, 0.06, sx * 0.92, 1.18, 0.72, color);       // spion
  }
  const bm = body.mesh(); g.add(bm); parts.body = bm;
  const wp = [[-0.8, 1.32, 'wheelFL'], [0.8, 1.32, 'wheelFR'], [-0.8, -1.32, 'wheelBL'], [0.8, -1.32, 'wheelBR']];
  for (const [x, z, name] of wp) {
    parts[name] = grp(g, x, 0.38, z); parts[name].add(wheel(0.38, 0.24));
    parts[name].userData.radius = 0.38;
  }
  g.scale.setScalar(scale);
  return finish('mobil', g, parts, 0.95, 'drive', speed);
}

export const kendaraan = { motor, sepeda, becak, angkot, mobil };
