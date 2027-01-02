import * as T from 'three';
import { buildings } from './bang.js';

const wood = '#935132', cream = '#fff1cd', dark = '#313743', red = '#c74532';
function model(name) {
  const root = new T.Group();
  root.name = name;
  const materials = new Map();
  function part(geometry, color, x,y,z) {
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color }));
    const mesh = new T.Mesh(geometry, materials.get(color));
    mesh.position.set(x,y,z);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  const box = (w,h,d,color,...xyz) => part(new T.BoxGeometry(w,h,d),color,...xyz);
  const tube = (r,h,color,...xyz) => part(new T.CylinderGeometry(r,r,h,24),color,...xyz);
  function sign(text,w,h,y,z) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = Math.round(768*h/w);
    const ctx = c.getContext('2d');
    ctx.fillStyle = cream;
    ctx.fillRect(0,0,c.width,c.height);
    ctx.fillStyle = '#183e3e';
    ctx.font = `900 ${c.height*.68}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text,384,c.height*.54,712);
    const panel = part(new T.PlaneGeometry(w,h),cream,0,y,z);
    panel.material = panel.material.clone();
    panel.material.color.set('white');
    panel.material.map = new T.CanvasTexture(c);
    panel.material.map.colorSpace = T.SRGBColorSpace;
  }
  return {root,box,tube,sign};
}

function warung({ text = 'WARUNG BU SARI', color = '#108575', ...options } = {}) {
  const root = buildings.house({ w: 3.8, floorH: 2.55, shopfront: {}, wall: '#ffe0a3',
    roofLook: 'tiles', roofColor: red, awning: { colors: [color,cream] }, sign: text, ...options });
  root.name = 'warung';
  return root;
}

function gerobak({ text = 'BAKSO', color = '#118b80' } = {}) {
  const {root,box,tube,sign} = model('gerobak');
  box(1.45,.58,.7,color,0,.64,0);
  box(1.58,.065,.8,wood,0,.96,0);
  sign(text,1.17,.31,.67,.355);
  for (const side of [-1,1]) {
    tube(.32,.09,dark,-.38,.32,.4*side).rotation.x = Math.PI/2;
    tube(.22,.1,cream,-.38,.32,.4*side).rotation.x = Math.PI/2;
    tube(.07,.115,wood,-.38,.32,.4*side).rotation.x = Math.PI/2;
    box(.06,.38,.06,dark,.59,.19,.28*side);
    box(.58,.06,.06,wood,.97,.87,.29*side);
    for (const x of [-.66,.66]) box(.055,.78,.055,wood,x,1.36,side*.31);
  }
  box(1.66,.1,.91,color,0,1.77,0);
  tube(.235,.25,'#c2cbd1',-.35,1.12,0);
  tube(.25,.04,cream,-.35,1.265,0);
  tube(.04,.05,dark,-.35,1.31,0);
  for (let i=0;i<5;i++) tube(.15,.052,cream,.34,1.02+i*.06,0);
  return root;
}

function posRonda({text='POS RONDA', color=red} = {}) {
  const {root,box,sign} = model('posRonda');
  box(2.6,.32,2,wood,0,.16,0);
  for (const x of [-1.18,1.18]) {
    for (const z of [-.88,.88]) box(.13,2,.13,wood,x,1.32,z);
    for (const y of [.55,.88]) box(.095,.14,1.8,wood,x,y,0);
  }
  for (const y of [.55,.88]) box(2.4,.14,.1,wood,0,y,-.88);
  for (const s of [-1,1]) box(3.1,.14,1.57,color,0,2.39,s*.69).rotation.x = s*.4;
  box(3.15,.16,.17,wood,0,2.68,0);
  box(2.5,.35,.1,wood,0,1.94,.92);
  box(1.8,.38,.1,wood,0,1.94,1.39);
  sign(text,1.62,.29,1.94,1.45);
  return root;
}

function gapura({text='SUKAMAJU', color=red} = {}) {
  const {root,box,sign} = model('gapura');
  for (const x of [-1.98,1.98]) {
    box(.46,3.7,.46,cream,x,1.85,0);
    box(.66,.8,.66,dark,x,.4,0);
    for (const y of [.86,3.1,3.85]) box(.68,.18,.68,color,x,y,0);
    box(.49,.14,.49,wood,x,4.01,0);
  }
  box(4,.62,.29,color,0,3.51,0);
  sign(text,3.18,.48,3.51,.15);
  return root;
}

function bendera({height=3.6} = {}) {
  const {root,box,tube} = model('bendera');
  tube(.18,.14,dark,0,.07,0);
  tube(.028,height,'#aab4c1',0,height/2,0);
  tube(.046,.08,'#ffbb36',0,height,0);
  // Kain bendera tersegmentasi agar bisa berkibar (applyWind mode 'flag').
  const kain=new T.Group(); kain.position.set(.02,height-.48,0); root.add(kain);
  for(const [y,c] of [[.2,'#e52130'],[-.2,'#ffffff']]) {
    const geo=new T.PlaneGeometry(1.2,.4,16,2);
    geo.translate(.6,0,0);
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.9,side:T.DoubleSide}));
    m.position.y=y; m.castShadow=m.receiveShadow=true; kain.add(m);
  }
  root.userData={parts:{kain}};
  return root;
}

function pagarBambu({count=14, color='#c99342'} = {}) {
  const {root,tube} = model('pagarBambu');
  if (!Number.isInteger(count) || count<2 || count>500) throw new RangeError('count: 2–500');
  for (let i=0;i<count;i++) {
    const h = 1.06 + .055*Math.cos(i*4);
    const x = (i-(count-1)/2)*.145;
    tube(.054,h,color,x,h/2,0);
    for (const y of [.32,.73]) tube(.059,.03,wood,x,y,0);
  }
  for (const y of [.22,.87]) tube(.043,count*.145,wood,0,y,-.08).rotation.z=Math.PI/2;
  return root;
}

function toren({color='#f67e29'} = {}) {
  const {root,tube,box} = model('toren');
  for (const x of [-.48,.48]) for (const z of [-.48,.48]) box(.08,1.8,.08,dark,x,.9,z);
  for (const y of [.36,1.8]) box(1.14,.085,1.14,dark,0,y,0);
  tube(.53,1.26,color,0,2.47,0);
  for (const y of [1.94,2.11,2.83,3]) tube(.56,.075,color,0,y,0);
  tube(.29,.12,dark,0,3.16,0);
  tube(.036,.35,cream,0,2,.67).rotation.x=Math.PI/2;
  tube(.036,1.82,cream,0,1.1,.81);
  return root;
}

function bangku({color='#17796a'} = {}) {
  const {root,box} = model('bangku');
  box(.44,.07,.44,color,0,.405,0);
  for (const x of [-.17,.17]) for (const z of [-.17,.17]) box(.055,.37,.055,color,x,.185,z);
  for (const z of [-.17,.17]) box(.34,.065,.055,color,0,.14,z);
  return root;
}

export const nusantara = {warung,gerobak,posRonda,gapura,bendera,pagarBambu,toren,bangku};
