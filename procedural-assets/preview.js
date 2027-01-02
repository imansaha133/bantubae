import * as T from 'three';
import { catalog, createAsset, disposeAsset, listMaterials, createMaterial, createTexturedAsset, hairStyles } from './index.js';
import { nusantara } from './src/nusantara.js';
import { vegetation } from './src/vegetation.js';
import { interior } from './src/interior.js';
import { hewan } from './src/hewan.js';
import { kendaraan } from './src/kendaraan.js';
const detail = document.querySelector('#detail');
import { outfitStyles } from './src/outfits.js';

const canvas = document.querySelector('canvas');
const select = document.querySelector('#assets');
const hair = document.querySelector('#hair');
const outfit = document.querySelector('#outfit');
const step = document.querySelector('#step');
function pose(model) {
  const angle=Number(step.value)/100;
  model.parts.leg_L.rotation.x=angle;
  model.parts.leg_R.rotation.x=-angle;
  model.parts.arm_L.rotation.x=-angle*.8;
  model.parts.arm_R.rotation.x=angle*.8;
  model.updateMatrixWorld(true);
}
step.oninput=()=>{pose(asset);draw();};
outfit.add(new Option('Kaos polos',''));
for (const id of Object.keys(outfitStyles)) outfit.add(new Option(id,id));
for (const id of ['messy','short','long','none',...Object.keys(hairStyles)]) hair.add(new Option(id,id));
const materials = document.querySelector('#materials');
const controls = document.querySelector('#controls');
const toggle = document.querySelector('#toggle');
const status = document.querySelector('[role=status]');
const shape = document.querySelector('#shape');
const mode = document.querySelector('#mode');
let sequence = 0;
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene = new T.Scene();
scene.background = new T.Color('#d6e4e1');
const camera = new T.PerspectiveCamera(36,1,.01,200);
scene.add(new T.HemisphereLight(0xffffff,0xffedd0,1.95));
const sun = new T.DirectionalLight(0xfff5e4,2.15);
sun.position.set(4,7,5);
scene.add(sun);
const grid = new T.GridHelper(20,40,0xa1bdb3,0xa1bdb3);
grid.material.transparent = true;
grid.material.opacity = .32;
scene.add(grid);

for (const [label,ids] of [['Nusantara', Object.keys(nusantara)],['Vegetasi Indonesia',Object.keys(vegetation)],['Interior',Object.keys(interior)],['Hewan',Object.keys(hewan)],['Kendaraan',Object.keys(kendaraan)],['Bang Animation', Object.keys(catalog).filter(id=>!Object.hasOwn(nusantara,id)&&!Object.hasOwn(vegetation,id)&&!Object.hasOwn(interior,id)&&!Object.hasOwn(hewan,id)&&!Object.hasOwn(kendaraan,id))]]) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const id of ids) group.append(new Option(id,id));
  select.append(group);
}
let asset, radius, yaw, pitch, zoom;
function draw() {
  const {clientWidth:w,clientHeight:h} = canvas;
  if (!w || !h) return;
  renderer.setSize(w,h,false);
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
  const distance = radius*3.5*zoom/Math.min(1,camera.aspect);
  camera.position.setFromSphericalCoords(distance,pitch,yaw);
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);
}
function reset() {
  yaw=.35; pitch=1.28; zoom=1;
  draw();
}
function display(next, label) {
  const bounds = new T.Box3().setFromObject(next,true);
  radius = bounds.getBoundingSphere(new T.Sphere()).radius;
  if (!Number.isFinite(radius) || radius<=0) throw new Error(`Geometri kosong: ${label}`);
  next.position.sub(bounds.getCenter(new T.Vector3()));
  grid.position.y = bounds.min.y + next.position.y - .003;
  if (asset) disposeAsset(asset);
  asset = next;
  scene.add(asset);
  document.querySelector('code').textContent = label;
  reset();
}
async function show() {
  const token = ++sequence;
  status.textContent = '';
  const avatar = controls.hidden && select.value==='avatar';
  document.querySelector('#salon').hidden = !avatar;
  document.querySelector('#wardrobe').hidden = !avatar;
  document.querySelector('#stride').hidden = !avatar;
  const isPlant=controls.hidden && Object.hasOwn(vegetation,select.value);
  document.querySelector('#plant').hidden=!isPlant;
  if(isPlant) {
    const model=createAsset(select.value,{detail:detail.value});
    document.querySelector('#triangles').textContent=`${model.userData.triangles.toLocaleString('id-ID')} segitiga`;
    return display(model,`createAsset('${select.value}', {detail:'${detail.value}'})`);
  }
  if (avatar) {
    const options = {hairStyle:hair.value};
    if (outfit.value) options.outfit = outfit.value;
    const model=createAsset('avatar',options);
    pose(model);
    return display(model,`createAvatar(${JSON.stringify(options)})`);
  }
  if (controls.hidden) return display(createAsset(select.value),`createAsset('${select.value}')`);
  status.textContent = 'Memuat material…';
  try {
    const records = await listMaterials();
    if (token!==sequence) return;
    if (!materials.length) {
      const groups = new Map();
      for (const {category,id} of records) {
        if (!groups.has(category)) {
          const group = document.createElement('optgroup');
          group.label = category;
          groups.set(category,group);
          materials.append(group);
        }
        groups.get(category).append(new Option(id,id));
      }
    }
    const id = materials.value;
    const target = shape.value;
    const style = mode.value;
    document.querySelector('#source').href = records.find(r=>r.id===id).source;
    let next,label;
    if (target==='box' || target==='sphere') {
      const mat = await createMaterial(id,{mode:style});
      next = new T.Mesh(target==='box' ? new T.BoxGeometry(2,2,.65) : new T.SphereGeometry(1,80,48),mat);
      label = `await createMaterial('${id}', { mode: '${style}' })`;
    } else {
      const slot = target==='tree' ? 'trunkMaterial' : 'wallMaterial';
      next = await createTexturedAsset(target,{[slot]:id,mode:style});
      label = `await createTexturedAsset('${target}', { ${slot}: '${id}', mode: '${style}' })`;
    }
    if (token!==sequence) return disposeAsset(next);
    display(next,label);
    status.textContent = '';
  } catch (e) {
    if (token===sequence) status.textContent = e.message;
  }
}
toggle.onclick = () => {
  controls.hidden = !controls.hidden;
  select.hidden = !controls.hidden;
  toggle.setAttribute('aria-pressed',String(!controls.hidden));
  toggle.textContent = controls.hidden ? 'Material PBR' : 'Kembali ke aset';
  show();
};
for (const field of [select,hair,outfit,materials,shape,mode,detail]) field.onchange = show;
for (const [id,step] of [['prev',-1],['next',1]]) {
  document.getElementById(id).onclick = () => {
    const field = controls.hidden ? select : materials;
    if (!field.length) return;
    field.selectedIndex = (field.selectedIndex+step+field.length)%field.length;
    show();
  };
}
document.querySelector('#reset').onclick = () => {
  step.value=0;
  if(asset?.parts?.leg_L) pose(asset);
  reset();
};
canvas.onpointerdown = e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = e=>{
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  yaw -= e.movementX*.01;
  pitch = T.MathUtils.clamp(pitch-e.movementY*.01,.08,3.06);
  draw();
};
canvas.onwheel = e=>{
  e.preventDefault();
  zoom = T.MathUtils.clamp(zoom*Math.exp(e.deltaY*.001),.4,2.5);
  draw();
};
show();
new ResizeObserver(draw).observe(canvas);
